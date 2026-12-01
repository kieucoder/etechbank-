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

# Crop from 'hình thiết kế-trang chủ.jpg' (815 x 2560)
Crop-Image "d:\eTechbank final\hình thiết kế-trang chủ.jpg" "d:\eTechbank final\scratch\tc_top.png" 0 0 815 450
Crop-Image "d:\eTechbank final\hình thiết kế-trang chủ.jpg" "d:\eTechbank final\scratch\tc_foot.png" 0 2200 815 360

# Crop from 'hình thiết kế- trang con.jpg' (2434 x 2482)
Crop-Image "d:\eTechbank final\hình thiết kế- trang con.jpg" "d:\eTechbank final\scratch\sub_top.png" 0 0 2434 500
Crop-Image "d:\eTechbank final\hình thiết kế- trang con.jpg" "d:\eTechbank final\scratch\sub_foot.png" 0 1900 2434 582
