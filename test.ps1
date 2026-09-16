Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile('C:\Users\Admin\Desktop\PHOTOBOTH\assets\frames\onestep-burgundy-bloom-9.png')
$bounds = @()
for ($y = 0; $y -lt $bmp.Height; $y += 50) { for ($x = 0; $x -lt $bmp.Width; $x += 50) { if ($bmp.GetPixel($x, $y).A -eq 0) { $bounds += @($x, $y) } } }
$bounds | Select-Object -First 10
