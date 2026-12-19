# Reconstruit le fichier unique Galaxie_EPS_SC.html à partir du dossier src/.
#   - <!--@include chemin--> (seul sur sa ligne) est remplacé par le contenu du fichier src/chemin
#   - "@css:chemin" (dans le JavaScript) est remplacé par le fichier src/css/chemin, en chaîne JS
#   - "@raw:chemin" (dans le JavaScript) est remplacé par le fichier src/chemin, en chaîne JS
#   - @asset:chemin est remplacé par l'image src/assets/chemin encodée en data: URI (base64)
# Utilisation : clic droit > « Exécuter avec PowerShell », ou double-clic sur build.cmd.
param([string]$Out = "Galaxie_EPS_SC.html")
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $root "src"
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Read-Src([string]$rel) {
  $p = Join-Path $src $rel
  if (-not (Test-Path -LiteralPath $p)) { throw "Fichier introuvable : src/$rel" }
  return [IO.File]::ReadAllText($p, $utf8)
}

$mimes = @{ ".webp" = "image/webp"; ".png" = "image/png"; ".jpg" = "image/jpeg"; ".jpeg" = "image/jpeg"; ".svg" = "image/svg+xml";
            ".gif" = "image/gif"; ".woff2" = "font/woff2"; ".woff" = "font/woff" }

function Expand-Includes([string]$text, [int]$depth) {
  if ($depth -gt 10) { throw "Inclusions trop imbriquées" }
  return [regex]::Replace($text, '(?m)^<!--@include ([^>\r\n]+)-->\r?\n', {
    param($m) Expand-Includes (Read-Src $m.Groups[1].Value.Trim()) ($depth + 1)
  })
}

function Build-Page([string]$page, [string]$Out) {
$html = Expand-Includes (Read-Src $page) 0
# "@css:chemin" dans le JavaScript : remplacé par le contenu de src/css/chemin, sous forme de chaîne JS
$html = [regex]::Replace($html, '"@css:([A-Za-z0-9_./-]+)"', {
  param($m) (Read-Src ("css/" + $m.Groups[1].Value)) | ConvertTo-Json -Compress
})
# "@raw:chemin" dans le JavaScript : remplacé par le contenu de src/chemin (page HTML intégrée), sous forme de chaîne JS
$html = [regex]::Replace($html, '"@raw:([A-Za-z0-9_./-]+)"', {
  param($m) (Read-Src $m.Groups[1].Value) | ConvertTo-Json -Compress
})
$html =[regex]::Replace($html, '@asset:([A-Za-z0-9_./-]+)', {
  param($m)
  $rel = $m.Groups[1].Value
  $p = Join-Path (Join-Path $src "assets") $rel
  if (-not (Test-Path -LiteralPath $p)) { throw "Image introuvable : src/assets/$rel" }
  $mime = $mimes[[IO.Path]::GetExtension($p).ToLower()]
  if (-not $mime) { throw "Type de fichier non géré : $rel" }
  "data:$mime;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($p))
})

$dest = Join-Path $root $Out
$dir = Split-Path -Parent $dest
if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
[IO.File]::WriteAllText($dest, $html, $utf8)
"Fichier reconstruit : $Out ({0:N0} Ko)" -f ((Get-Item -LiteralPath $dest).Length / 1KB)
}
Build-Page "index.html" $Out
# page du téléphone (à mettre en ligne) : dossier telephone/
Build-Page "telephone/index.html" "telephone/index.html"
[IO.File]::WriteAllText((Join-Path $root "telephone/sw.js"), (Read-Src "telephone/sw.js"), $utf8)
