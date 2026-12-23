import sys
import subprocess
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent

def run_compose(command):
    print(f"Running: docker compose {' '.join(command)}")
    subprocess.run(
        ["docker", "compose", *command],
        cwd=PROJECT_DIR,
        check=True,
    )

def main():
    try:
        run_compose(["pull"])
        run_compose(["up", "-d", "--wait"])
    except FileNotFoundError:
        print("Docker was not found. Install Docker Desktop or Docker Engine first.", file=sys.stderr)
        return 1
    except subprocess.CalledProcessError as error:
        print(f"Docker Compose failed with exit code {error.returncode}.", file=sys.stderr)
        return error.returncode

    print("Deployment completed successfully.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
