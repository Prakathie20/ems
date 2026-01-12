param(
  [switch]$ImportDB
)

# Run-all script: imports DB schema (optional) and starts backend & frontend in new PowerShell windows.
Set-StrictMode -Version Latest

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Write-Host "Project root: $root"

if ($ImportDB) {
  $schema = Join-Path $root 'database\schema.sql'
  if (-Not (Test-Path $schema)) {
    Write-Error "Schema file not found: $schema"
  } else {
    $dbUrl = $env:DATABASE_URL
    if (-not $dbUrl) {
      Write-Host "No DATABASE_URL environment variable set. Attempting local 'emsdb'..."
      $dbName = 'emsdb'
    } else {
      # attempt to parse database name from DATABASE_URL
      try {
        $uri = [uri]$dbUrl
        $dbName = $uri.AbsolutePath.TrimStart('/')
      } catch {
        $dbName = 'emsdb'
      }
    }

    Write-Host "Using database: $dbName"

    # create database if createdb exists
    $createdbPath = (Get-Command createdb -ErrorAction SilentlyContinue).Source
    if ($createdbPath) {
      Write-Host "Creating database (if not exists): $dbName"
      & createdb $dbName 2>$null
    } else {
      Write-Host "'createdb' not found in PATH. Skipping create step. Ensure DB exists."
    }

    $psqlPath = (Get-Command psql -ErrorAction SilentlyContinue).Source
    if ($psqlPath) {
      Write-Host "Importing schema from $schema into $dbName"
      & psql -d $dbName -f $schema
    } else {
      Write-Host "'psql' not found in PATH. Cannot import schema automatically."
    }
  }
}

# Start backend in new window
$backend = Join-Path $root 'backend'
if (Test-Path $backend) {
  Write-Host "Starting backend in new PowerShell window..."
  Start-Process -FilePath powershell -ArgumentList "-NoExit","-Command","cd '$backend'; npm run dev" -WorkingDirectory $backend
} else {
  Write-Host "Backend folder not found: $backend"
}

# Start frontend in new window
$frontend = Join-Path $root 'frontend'
if (Test-Path $frontend) {
  Write-Host "Starting frontend in new PowerShell window..."
  Start-Process -FilePath powershell -ArgumentList "-NoExit","-Command","cd '$frontend'; npm run dev" -WorkingDirectory $frontend
} else {
  Write-Host "Frontend folder not found: $frontend"
}

Write-Host "Launch complete. Check the new PowerShell windows for server logs."
