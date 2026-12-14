$ext = @('.js','.jsx','.json','.css','.html','.md','.yml','.yaml','.py','.sh','.txt','.csv')
$excluidas = '\\(node_modules|dist|build|\.next|\.git|\.vite|\.vitest-cache)\\'
Get-ChildItem -Recurse -File -Force |
  Where-Object { $_.FullName -notmatch $excluidas -and $_.Name -ne 'package-lock.json' -and $_.Name -ne 'MediConecta_codigo.txt' -and $_.Name -notlike '.env*' -and $ext -contains $_.Extension.ToLower() } |
  ForEach-Object { "`n===== " + (Resolve-Path -LiteralPath $_.FullName -Relative) + " ====="; Get-Content -LiteralPath $_.FullName -Raw -Encoding UTF8 } |
  Out-File -FilePath "..\MediConecta_codigo.txt" -Encoding utf8
