# Run with PowerShell 7 on x64 Windows after npm ci.
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$dir=New-Item -ItemType Directory -Force -Path 'installer/dist/final'
$stage=New-Item -ItemType Directory -Path (Join-Path $dir ([guid]::NewGuid().ToString('N')))
$node=(Get-Command node.exe).Source
$version=& $node -v
if($version -notmatch '^v\d+\.\d+\.\d+$' -or (Get-AuthenticodeSignature $node).Status -ne 'Valid'){throw 'Use signed Node.js for Windows'}
Copy-Item -LiteralPath $node,'build.mjs','vi.json','patch.json','checksums.json','installer/apply.mjs','installer/original.json','font-delta.json','fonts/Noto-OFL.txt' -Destination $stage -Recurse
foreach($name in 'ooz-wasm','pathofexile-dat'){
 $module=New-Item -ItemType Directory -Force -Path "$stage/node_modules/$name"
 $files=@('package.json')
 if($name -eq 'ooz-wasm'){$files+=@('build/ooz.js','index.js','LICENSE')}
 else{$files+=@('dist/bundles.js','dist/bundles/bundle.js','dist/bundles/index-bundle.js','dist/bundles/index-paths.js','dist/bundles/load-util.js','dist/utils/findSequence.js','dist/utils/murmur2.js')}
 foreach($file in $files){
  New-Item -ItemType Directory -Force (Split-Path "$module/$file")|Out-Null
  Copy-Item -LiteralPath "node_modules/$name/$file" -Destination "$module/$file" -Recurse
 }
}
Invoke-WebRequest "https://raw.githubusercontent.com/nodejs/node/$version/LICENSE" -OutFile "$stage/Node-LICENSE.txt"
$source="$stage/ooz-source.zip"
Invoke-WebRequest 'https://codeload.github.com/SnosMe/ooz-wasm/zip/ebed82851988add824e092dc4db320c8fa39aaca' -OutFile $source
if((Get-FileHash $source).Hash -ne '5E1226C49EAF462503047C3ECBEAC10E56EF7519D9C50D7F97F22FB976FD0C2F'){throw 'Unexpected ooz source'}
Copy-Item node_modules/pathofexile-dat-schema/LICENSE "$stage/node_modules/pathofexile-dat/LICENSE"
$zip="$stage.zip"
[IO.Compression.ZipFile]::CreateFromDirectory($stage.FullName,$zip)
$csc="$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "/resource:$zip,payload" "/out:$dir\PoE2-VietHoa.exe" installer\Installer.cs
if($LASTEXITCODE){throw "csc error $LASTEXITCODE"}
Get-FileHash "$dir\PoE2-VietHoa.exe"
