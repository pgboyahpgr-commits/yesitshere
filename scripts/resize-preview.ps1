Add-Type -AssemblyName System.Drawing
$names = @("feed", "proof-room")
$temp = [System.IO.Path]::GetTempPath()
Add-Type -AssemblyName System.Drawing
foreach ($name in $names) {
  $src = "D:\games\promptwarshigh\docs\screenshots\$name.png"
  $img = [System.Drawing.Image]::FromFile($src)
  $w = 1100
  $h = [int]($img.Height * ($w / $img.Width))
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, $w, $h)
  $out = Join-Path $temp "$name-preview.png"
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  Write-Output $out
}
