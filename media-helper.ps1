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

$out = @{
    active    = $true
    title     = $props.Title
    artist    = $props.Artist
    isPlaying = ($playback.PlaybackStatus -eq [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionPlaybackStatus]::Playing)
    position  = [int]$timeline.Position.TotalSeconds
    duration  = [int]$timeline.EndTime.TotalSeconds
}

$out | ConvertTo-Json -Compress