$ErrorActionPreference = 'Stop'
if ([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString() -ne 'X64') { throw 'Windows x64 required' }
$dir = Join-Path $env:LOCALAPPDATA 'Programs\Luma'
$exe = Join-Path $dir 'luma.exe'
if ((Test-Path $exe) -or (Get-Command luma -ErrorAction SilentlyContinue)) { throw 'Use luma --update' }
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$tmp = Join-Path $dir (([guid]::NewGuid().ToString()) + '.exe')
try {
  $work = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
  New-Item -ItemType Directory -Path $work | Out-Null
  $zip = Join-Path $work 'package.zip'
  try {
    try {
      Invoke-WebRequest -UseBasicParsing -Uri 'https://luma.ukysdev.de/Luma-1.0.0-beta.2.4-Windows-x64.zip' -OutFile $zip
    } catch {
      Invoke-WebRequest -UseBasicParsing -Uri 'https://raw.githubusercontent.com/ukysdev/luma/main/Luma-1.0.0-beta.2.4-Windows-x64.zip' -OutFile $zip
    }
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne 'b8ecc583fd6ba0f9ab54c9b0b1ceb9ef303abf1acf3c6d725663c67eeb75c0f3') {throw 'Invalid Luma ZIP'}
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [IO.Compression.ZipFile]::OpenRead($zip)
    try {
      [IO.Compression.ZipFileExtensions]::ExtractToFile($archive.GetEntry('luma.exe'), $tmp)
    } finally { $archive.Dispose() }
  } finally {
    if (Test-Path -LiteralPath $zip) {Remove-Item -LiteralPath $zip}
    Remove-Item -LiteralPath $work
  }
  if ((Get-FileHash $tmp -Algorithm SHA256).Hash -ne '6a12a6a469c68dfa1bfd82670ea71a86cff98d1e0c15b868a7634048e3d2877c') {throw 'SHA-256 mismatch'}
  if ((& $tmp --version) -ne 'Luma 1.0.0-beta.2.4') {throw 'Version mismatch'}
  [IO.File]::Move($tmp,$exe)
  $path = [string][Environment]::GetEnvironmentVariable('Path','User')
  if (($path -split ';') -notcontains $dir) {
    [Environment]::SetEnvironmentVariable('Path',(($path.TrimEnd(';') + ';' + $dir).TrimStart(';')),'User')
  }
  $env:Path = "$dir;$env:Path"
  Write-Output 'Luma 1.0.0-beta.2.4 installed'
} finally {
  if(Test-Path $tmp){Remove-Item -LiteralPath $tmp}
}
