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
$reports=@()
try {
 Invoke-Cdp 'Page.enable' | Out-Null
 foreach ($size in @(@(1920,1080),@(1440,900),@(1366,768),@(1280,720),@(1200,680),@(1024,768),@(960,600),@(857,495))) {
  Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=$size[0];height=$size[1];deviceScaleFactor=1;mobile=$false} | Out-Null
  Open-Fixture 'tab=overview&samples=reference'
  Read-JavaScript 'document.fonts.ready.then(()=>true)' | Out-Null
  $report=Read-JavaScript '(()=>{const nodes=[...document.querySelectorAll(".reception-dashboard section,.reception-activity li,.reception-legend,.reception-chart-group")];return {width:innerWidth,height:innerHeight,scrollHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth,noVerticalScroll:document.documentElement.scrollHeight<=innerHeight,noHorizontalScroll:document.documentElement.scrollWidth<=innerWidth,allSectionsVisible:nodes.every(el=>el.getBoundingClientRect().bottom<=innerHeight),feedCount:document.querySelectorAll(".reception-activity li").length,clipping:[...document.querySelectorAll("body,main,.reception-dashboard,.reception-activity")].some(el=>getComputedStyle(el).overflowY==="hidden"),lowest:Math.max(...nodes.map(el=>el.getBoundingClientRect().bottom))}})()'
  $reports+=$report
  $shot=Invoke-Cdp 'Page.captureScreenshot' @{format='png';captureBeyondViewport=$false}
  [IO.File]::WriteAllBytes((Join-Path $outputFolder "refinement/fit-$($size[0]).png"),[Convert]::FromBase64String($shot.data))
 }
 $reports | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 (Join-Path $outputFolder 'refinement/fit-results.json')
 $reports | Format-Table
 if(@($reports | Where-Object {!$_.noVerticalScroll -or !$_.noHorizontalScroll -or !$_.allSectionsVisible -or $_.clipping -or $_.feedCount -ne 6}).Count) { throw 'Fit checks failed' }
} finally { $socket.Dispose() }
