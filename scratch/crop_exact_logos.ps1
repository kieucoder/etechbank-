Add-Type -AssemblyName System.Drawing

function Crop-Image($srcPath, $dstPath, $x, $y, $w, $h) {
  $img = [System.Drawing.Image]::FromFile($srcPath)
  $rect = New-Object System.Drawing.Rectangle($x, $y, $w, $h)
  $crop = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($crop)
  $g.DrawImage($img, 0, 0, $rect, [System.Drawing.GraphicsUnit]::Pixel)
  $crop.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $crop.Dispose()
  $img.Dispose()
  Write-Host "Saved $dstPath ($w x $h)"
}

# 1. Header logo from 'hình thiết kế- trang con.jpg'
Crop-Image "d:\eTechbank final\hình thiết kế- trang con.jpg" "d:\eTechbank final\scratch\exact_header_logo.png" 130 86 572 68

# 2. Footer logo from 'hình thiết kế- trang con.jpg'
Crop-Image "d:\eTechbank final\hình thiết kế- trang con.jpg" "d:\eTechbank final\scratch\exact_footer_logo.png" 137 1928 565 96

# 3. Hero banner logo from 'hình thiết kế-trang chủ.jpg'
Crop-Image "d:\eTechbank final\hình thiết kế-trang chủ.jpg" "d:\eTechbank final\scratch\exact_hero_logo.png" 148 142 514 100
