$ErrorActionPreference = 'Stop'
$base = 'http://localhost:4000/api'
$pass = 0; $fail = 0
function Check($name, [scriptblock]$fn) {
  try { $msg = & $fn; Write-Host ("PASS  {0,-16} {1}" -f $name, $msg); $script:pass++ }
  catch { Write-Host ("FAIL  {0,-16} {1}" -f $name, $_.Exception.Message); $script:fail++ }
}

$token = $null
$petId = $null

Check 'health'    { (Invoke-RestMethod "$base/health").message }
Check 'login'     {
  $l = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"email":"alex@petpremium.dev","password":"password123"}'
  $script:token = $l.data.token
  "user=$($l.data.user.fullName) tokenLen=$($l.data.token.Length)"
}
$hdr = @{ Authorization = "Bearer $token" }
Check 'auth/me'   { $m = Invoke-RestMethod "$base/auth/me" -Headers $hdr; "email=$($m.data.email) role=$($m.data.role)" }
Check 'pets list' {
  $p = Invoke-RestMethod "$base/pets?limit=5" -Headers $hdr
  $script:petId = $p.data[0].id
  "count=$($p.data.Count) total=$($p.meta.total) first=$($p.data[0].name)"
}
Check 'pet detail' { "name=$((Invoke-RestMethod "$base/pets/$petId" -Headers $hdr).data.name)" }
Check 'my-listings' { "count=$((Invoke-RestMethod "$base/pets/my-listings" -Headers $hdr).data.Count)" }
Check 'shops list' { $s = Invoke-RestMethod "$base/shops?limit=5" -Headers $hdr; "count=$($s.data.Count) first=$($s.data[0].shopName)" }
Check 'favorites'  { "count=$((Invoke-RestMethod "$base/favorites" -Headers $hdr).data.Count)" }
Check 'chats'      { "count=$((Invoke-RestMethod "$base/chats" -Headers $hdr).data.Count)" }
Check 'notifications' { "count=$((Invoke-RestMethod "$base/notifications" -Headers $hdr).data.Count)" }
Check 'unauthorized 401' {
  try { Invoke-RestMethod "$base/auth/me" | Out-Null; throw 'expected 401' }
  catch { if ($_.Exception.Response.StatusCode.value__ -eq 401) { 'correctly rejected' } else { throw } }
}

Write-Host ""
Write-Host ("RESULT: $pass passed, $fail failed")
