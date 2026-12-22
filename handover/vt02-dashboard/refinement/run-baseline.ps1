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


 foreach ($size in @(@(1920,1080),@(1440,900),@(1366,768),@(1280,720),@(1200,680),@(1024,768),@(390,844),@(320,740))) {
  Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=$size[0];height=$size[1];deviceScaleFactor=1;mobile=$false} | Out-Null
  Open-Fixture 'tab=overview&samples=reference'
  Read-JavaScript 'document.fonts.ready.then(()=>true)' | Out-Null
  $expression = 'new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="/handover/vt02-dashboard/refinement/baseline-checks.js";script.onload=()=>resolve(window.refinementResults);script.onerror=reject;document.body.append(script);})'
  $report=Read-JavaScript $expression
  $reports+=$report
  $shot=Invoke-Cdp 'Page.captureScreenshot' @{format='png';captureBeyondViewport=$false}
  [IO.File]::WriteAllBytes((Join-Path $outputFolder "refinement/after-$($size[0]).png"),[Convert]::FromBase64String($shot.data))
 }
 # Browser zoom shrinks the CSS viewport; deviceScaleFactor preserves physical capture size.
 foreach ($zoom in @(1.25,1.5)) {
  $w=[int](1440/$zoom);$h=[int](900/$zoom)
  Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=$w;height=$h;deviceScaleFactor=$zoom;mobile=$false} | Out-Null
  Open-Fixture 'tab=overview&samples=reference'
  Read-JavaScript 'document.fonts.ready.then(()=>true)' | Out-Null
  $report=Read-JavaScript $expression
  $report | Add-Member -NotePropertyName zoomEquivalent -NotePropertyValue $zoom
  $reports+=$report
  $shot=Invoke-Cdp 'Page.captureScreenshot' @{format='png';captureBeyondViewport=$false}
  [IO.File]::WriteAllBytes((Join-Path $outputFolder "refinement/zoom-$zoom.png"),[Convert]::FromBase64String($shot.data))
 }
 $reports | ConvertTo-Json -Depth 15 | Set-Content -Encoding UTF8 (Join-Path $outputFolder 'refinement/baseline-results.json')
 $reports | Select-Object width,height,zoomEquivalent,passed,total | Format-Table
 if(@($reports | Where-Object {$_.passed -ne $_.total}).Count) { throw 'Baseline checks failed' }
} finally { $socket.Dispose() }




