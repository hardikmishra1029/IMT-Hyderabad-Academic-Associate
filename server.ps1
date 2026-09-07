$Port = 8080
$RootPath = "C:\Users\hardi\.gemini\antigravity\scratch\academic-aid-erp"

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:8080/")
$Listener.Prefixes.Add("http://127.0.0.1:8080/")

try {
    $Listener.Start()
    Write-Host "Academic Associate ERP Server running at http://localhost:8080/"
} catch {
    Write-Host "Failed to start listener on port 8080: $_"
    exit 1
}

while ($Listener.IsListening) {
    try {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response

        $UrlPath = $Request.Url.LocalPath
        if ($UrlPath -eq "/" -or [string]::IsNullOrEmpty($UrlPath)) {
            $UrlPath = "/index.html"
        }

        $FilePath = Join-Path $RootPath ($UrlPath.TrimStart('/').Replace('/', '\'))

        if (Test-Path -Path $FilePath -PathType Leaf) {
            $Extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
            $ContentType = switch ($Extension) {
                ".html" { "text/html; charset=utf-8" }
                ".css"  { "text/css; charset=utf-8" }
                ".js"   { "application/javascript; charset=utf-8" }
                ".json" { "application/json; charset=utf-8" }
                ".png"  { "image/png" }
                ".jpg"  { "image/jpeg" }
                ".svg"  { "image/svg+xml" }
                default { "application/octet-stream" }
            }

            $Response.ContentType = $ContentType
            $Response.AddHeader("Access-Control-Allow-Origin", "*")
            $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
            $Response.ContentLength64 = $Bytes.Length
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        } else {
            $Response.StatusCode = 404
            $NotFoundMsg = "404 File Not Found: " + $UrlPath
            $Bytes = [System.Text.Encoding]::UTF8.GetBytes($NotFoundMsg)
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        }
        $Response.Close()
    } catch {
        # continue
    }
}
