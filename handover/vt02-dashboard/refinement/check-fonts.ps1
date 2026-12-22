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
try {
 Invoke-Cdp 'DOM.enable' | Out-Null
 Invoke-Cdp 'CSS.enable' | Out-Null
 $doc=Invoke-Cdp 'DOM.getDocument'
 $fonts=@()
 foreach ($selector in @('.reception-task strong','.reception-task-label','.reception-event strong')) {
  $node=Invoke-Cdp 'DOM.querySelector' @{nodeId=$doc.root.nodeId;selector=$selector}
  $data=Invoke-Cdp 'CSS.getPlatformFontsForNode' @{nodeId=$node.nodeId}
  $fonts+=@{selector=$selector;data=$data}
 }
 $fonts | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 (Join-Path $outputFolder 'refinement/rendered-fonts.json')
 $fonts | ConvertTo-Json -Depth 10
} finally { $socket.Dispose() }
