param([string]$Action = "get")

$ErrorActionPreference = "SilentlyContinue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null

$manager = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
$session = $manager.GetCurrentSession()

if (-not $session) {
    '{"active":false}'
    exit 0
}

if ($Action -eq "toggle") {
    Await ($session.TryTogglePlayPauseAsync()) ([bool]) | Out-Null
    exit 0
}
if ($Action -eq "next") {
    Await ($session.TrySkipNextAsync()) ([bool]) | Out-Null
    exit 0
}
if ($Action -eq "prev") {
    Await ($session.TrySkipPreviousAsync()) ([bool]) | Out-Null
    exit 0
}

$props = Await ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
$playback = $session.GetPlaybackInfo()
$timeline = $session.GetTimelineProperties()

$thumbBase64 = ""
if ($props.Thumbnail) {
    $stream = Await ($props.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
    if ($stream -and $stream.Size -gt 0) {
        $size = [uint32]$stream.Size
        $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
        Await ($reader.LoadAsync($size)) ([uint32]) | Out-Null
        $bytes = New-Object byte[] $size
        $reader.ReadBytes($bytes)
        $thumbBase64 = "data:$($stream.ContentType);base64," + [Convert]::ToBase64String($bytes)
        $reader.Dispose()
        $stream.Dispose()
    }
}

$out = @{
    active = $true
    title = $props.Title
    artist = $props.Artist
    isPlaying = ($playback.PlaybackStatus -eq [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionPlaybackStatus]::Playing)
    position = [int]$timeline.Position.TotalSeconds
    duration = [int]$timeline.EndTime.TotalSeconds
    thumbnail = $thumbBase64
}

$out | ConvertTo-Json -Compress