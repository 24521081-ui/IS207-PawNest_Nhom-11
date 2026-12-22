param([int]$DebugPort = 9227, [int]$HttpPort = 8097)
$ErrorActionPreference = 'Stop'
$targets = (Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$DebugPort/json/list").Content | ConvertFrom-Json
$target = $targets | Where-Object type -eq page | Select-Object -First 1
$outputFolder = Join-Path (Get-Location) 'handover/vt02-dashboard'
$socket = [Net.WebSockets.ClientWebSocket]::new()
$socket.ConnectAsync([uri]$target.webSocketDebuggerUrl, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
$script:messageId = 0
function Invoke-Cdp($method, $parameters = @{}) {
    $script:messageId++
    $id = $script:messageId
    $bytes = [Text.Encoding]::UTF8.GetBytes((@{id=$id;method=$method;params=$parameters} | ConvertTo-Json -Depth 20 -Compress))
    $socket.SendAsync([ArraySegment[byte]]::new($bytes), [Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
    do {
        $stream = [IO.MemoryStream]::new()
        do {
            $buffer = New-Object byte[] 65536
            $received = $socket.ReceiveAsync([ArraySegment[byte]]::new($buffer),[Threading.CancellationToken]::None).GetAwaiter().GetResult()
            $stream.Write($buffer,0,$received.Count)
        } while (!$received.EndOfMessage)
        $message = [Text.Encoding]::UTF8.GetString($stream.ToArray()) | ConvertFrom-Json
        $stream.Dispose()
    } while ($message.id -ne $id)
    if ($message.error) { throw ($message.error | ConvertTo-Json -Compress) }
    return $message.result
}
function Read-JavaScript($expression) {
    $result = Invoke-Cdp 'Runtime.evaluate' @{expression=$expression;returnByValue=$true;awaitPromise=$true}
    if ($result.exceptionDetails) { throw ($result.exceptionDetails | ConvertTo-Json -Depth 5 -Compress) }
    return $result.result.value
}
function Open-Fixture($query) {
    $navigation = [guid]::NewGuid().ToString('N')
    Invoke-Cdp 'Page.navigate' @{url="http://127.0.0.1:$HttpPort/handover/vt02-dashboard/fixture.php?$query&run=$navigation"} | Out-Null
    for ($attempt=0; $attempt -lt 100; $attempt++) {
        try {
            if (Read-JavaScript "location.search.includes('$navigation') && document.readyState==='complete'") { return }
        } catch { if ($attempt -eq 99) { throw } }
        Start-Sleep -Milliseconds 100
    }
    throw 'Fixture navigation did not complete'
}
$checks=@()
try {
 Invoke-Cdp 'Page.enable' | Out-Null
 Invoke-Cdp 'Page.addScriptToEvaluateOnNewDocument' @{source='window.uiErrors=[];addEventListener("error",e=>uiErrors.push(e.message));addEventListener("unhandledrejection",e=>uiErrors.push(String(e.reason)));'} | Out-Null
 Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=1440;height=900;deviceScaleFactor=1;mobile=$false} | Out-Null
 Open-Fixture 'tab=overview&samples=reference'
 $before=Read-JavaScript '(()=>{const el=document.querySelector(".reception-task"),r=el.getBoundingClientRect(),s=getComputedStyle(el.querySelector("strong"));return {x:r.x,y:r.y,width:r.width,height:r.height,weight:s.fontWeight,size:s.fontSize}})()'
 Invoke-Cdp 'Input.dispatchMouseEvent' @{type='mouseMoved';x=($before.x+30);y=($before.y+20)} | Out-Null
 Start-Sleep -Milliseconds 200
 $hover=Read-JavaScript '(()=>{const el=document.querySelector(".reception-task"),r=el.getBoundingClientRect(),s=getComputedStyle(el.querySelector("strong"));return {x:r.x,y:r.y,width:r.width,height:r.height,weight:s.fontWeight,size:s.fontSize,background:getComputedStyle(el).backgroundColor}})()'
 $checks+=@{name='Queue hover uses #EDF4F9';pass=$hover.background -eq 'rgb(237, 244, 249)'}
 $checks+=@{name='Hover preserves geometry, weight and font size';pass=($before.x -eq $hover.x -and $before.y -eq $hover.y -and $before.width -eq $hover.width -and $before.height -eq $hover.height -and $before.weight -eq $hover.weight -and $before.size -eq $hover.size)}
 $chart=Read-JavaScript '(()=>{const r=document.querySelector(".reception-rooms").getBoundingClientRect();return {x:r.x+10,y:r.y+40}})()'
 Invoke-Cdp 'Input.dispatchMouseEvent' @{type='mouseMoved';x=$chart.x;y=$chart.y} | Out-Null
 $checks+=@{name='Room chart container has no hover background';pass=(Read-JavaScript 'getComputedStyle(document.querySelector(".reception-rooms")).backgroundColor') -eq 'rgba(0, 0, 0, 0)'}
 Read-JavaScript 'document.querySelector(".reception-task").focus();true' | Out-Null
 Invoke-Cdp 'Input.dispatchKeyEvent' @{type='keyDown';key='Tab';code='Tab';windowsVirtualKeyCode=9} | Out-Null
 Invoke-Cdp 'Input.dispatchKeyEvent' @{type='keyUp';key='Tab';code='Tab';windowsVirtualKeyCode=9} | Out-Null
 $checks+=@{name='Keyboard Tab reaches handover with visible focus';pass=(Read-JavaScript 'document.activeElement.dataset.interaction==="handover" && document.activeElement.matches(":focus-visible") && getComputedStyle(document.activeElement).outlineStyle==="solid"')}
 $checks+=@{name='No uncaught JS error or unhandled promise rejection';pass=(Read-JavaScript 'uiErrors.length===0')}
 foreach ($role in @('VT03','VT04','VT05','VT06')) {
  $html=(Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$HttpPort/handover/vt02-dashboard/fixture.php?role=$role&tab=overview").Content
  $checks+=@{name="$role does not load ReceptionOverview stylesheet or scope";pass=(!$html.Contains('ReceptionOverview.css') -and !$html.Contains(' staff-ops-theme reception-overview'))}
 }
 $checks | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 (Join-Path $outputFolder 'refinement/interaction-results.json')
 $checks | Format-Table
 if(@($checks | Where-Object {!$_.pass}).Count) { throw 'Interaction checks failed' }
} finally { $socket.Dispose() }
