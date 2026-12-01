Add-Type -AssemblyName System.Drawing
function Check-Bounds($path) {
  $bmp = [System.Drawing.Bitmap]::FromFile($path)
  $w = $bmp.Width; $h = $bmp.Height
  $minX = $w; $maxX = 0; $minY = $h; $maxY = 0
  for ($y = 0; $y -lt $h; $y += 5) {
    for ($x = 0; $x -lt $w; $x += 5) {
      $c = $bmp.GetPixel($x, $y)
      if ($c.A -gt 20) {
        if ($x -lt $minX) { $minX = $x }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  $bmp.Dispose()
  Write-Host "$path -> Size: ${w}x${h} | Visible: X=${minX}..${maxX} (w=$($maxX-$minX)), Y=${minY}..${maxY} (h=$($maxY-$minY))"
}
Check-Bounds "d:\eTechbank final\logo-moi.original.png"
Check-Bounds "d:\eTechbank final\logo-tròn-footer-banner.png"
Check-Bounds "d:\eTechbank final\logo-tròn-header.png"
