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
$all = @()
try {
    Invoke-Cdp 'Runtime.enable' | Out-Null
    Invoke-Cdp 'Page.enable' | Out-Null
    foreach ($width in @(1440,1024,857,390,320)) {
        Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=$width;height=1000;deviceScaleFactor=1;mobile=$false} | Out-Null
        Open-Fixture 'tab=overview&test=1'
        $json = Read-JavaScript 'new Promise(resolve=>{const poll=()=>document.querySelector("#test-results")?resolve(document.querySelector("#test-results").textContent):setTimeout(poll,50);poll();})'
        $json | Set-Content -Encoding UTF8 (Join-Path $outputFolder "results-$width.json")
        $report = $json | ConvertFrom-Json
        $all += @{viewport=$width;passed=$report.passed;total=$report.total;failures=@($report.results | Where-Object status -eq FAIL)}
        Read-JavaScript 'document.querySelector("#test-results").remove(); new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))' | Out-Null
        $height = Read-JavaScript 'document.documentElement.scrollHeight'
        $image = Invoke-Cdp 'Page.captureScreenshot' @{format='png';captureBeyondViewport=$true;clip=@{x=0;y=0;width=$width;height=$height;scale=1}}
        [IO.File]::WriteAllBytes((Join-Path $outputFolder "viewport-$width.png"),[Convert]::FromBase64String($image.data))
    }
    foreach ($width in @(1440,857,390)) {
        $referenceHeight = if ($width -eq 857) { 418 } else { 1000 }
        Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=$width;height=$referenceHeight;deviceScaleFactor=1;mobile=$false} | Out-Null
        Open-Fixture 'tab=overview&samples=reference&test=1'
        $json = Read-JavaScript 'document.querySelector("#test-results").textContent'
        $json | Set-Content -Encoding UTF8 (Join-Path $outputFolder "reference-results-$width.json")
        $report=$json | ConvertFrom-Json
        $all += @{referenceViewport=$width;passed=$report.passed;total=$report.total;failures=@($report.checks | Where-Object status -eq FAIL)}
        Read-JavaScript 'document.querySelector("#test-results").remove(); new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))' | Out-Null
        $image=Invoke-Cdp 'Page.captureScreenshot' @{format='png';captureBeyondViewport=$false}
        [IO.File]::WriteAllBytes((Join-Path $outputFolder "reference-$width.png"),[Convert]::FromBase64String($image.data))
    }
    Invoke-Cdp 'Emulation.setDeviceMetricsOverride' @{width=1440;height=1000;deviceScaleFactor=1;mobile=$false} | Out-Null
    foreach ($query in @('tab=billing','tab=history','trang=le-tan-pos','trang=le-tan-lich-dat','trang=le-tan-lich-dat&tab=rooms','trang=le-tan-khach-hang','trang=le-tan-don-hang','tab=overview&branch=CN02')) {
        Open-Fixture $query
        $data = Read-JavaScript '({title:document.querySelector("h1").textContent,view:document.querySelector("#staff-app")?.dataset.view,roomMap:!!document.querySelector(".rm-map"),error:document.querySelector("main").textContent.includes("Không thể tải dữ liệu"),content:document.querySelector("main").textContent.length,overflow:document.documentElement.scrollWidth>innerWidth})'
        $all += @{route=$query;data=$data}
    }
    $all | ConvertTo-Json -Depth 12 | Set-Content -Encoding UTF8 (Join-Path $outputFolder 'browser-results.json')
    $all | ConvertTo-Json -Depth 12
    if (@($all | Where-Object { $_.passed -ne $_.total -or $_.data.error -or $_.data.overflow }).Count) { throw 'Browser checks failed; inspect browser-results.json' }
} finally { $socket.Dispose() }
