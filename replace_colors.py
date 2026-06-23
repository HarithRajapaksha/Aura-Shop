import os
import re

# Directory to scan
FRONTEND_DIR = r"d:\.netProject\MyApp\ecommercfrontend"

# Replacement map for non-standard color classes
REPLACEMENTS = {
    "purple-650": "purple-600",
    "purple-550": "purple-500",
    "purple-750": "purple-700",
    "purple-605": "purple-600",
    "indigo-650": "indigo-600",
    "indigo-550": "indigo-500",
    "indigo-750": "indigo-700",
    "red-650": "red-600",
    "red-750": "red-700",
    "red-305": "red-300",
    "zinc-650": "zinc-600",
    "zinc-850": "zinc-800",
    "zinc-805": "zinc-800",
    "zinc-355": "zinc-400",
    "zinc-350": "zinc-400",
    "zinc-55": "zinc-100",
    "zinc-905": "zinc-900",
    "zinc-150": "zinc-200",
    "zinc-105": "zinc-100",
    "zinc-205": "zinc-200",
    "zinc-305": "zinc-300",
    "zinc-850": "zinc-800",
    "emerald-650": "emerald-600",
    "emerald-450": "emerald-500",
    "emerald-250": "emerald-300",
    "emerald-405": "emerald-400",
    "blue-105": "blue-100",
    "blue-605": "blue-600",
    "amber-250": "amber-300",
}

def process_file(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    original_content = content
    for bad, good in REPLACEMENTS.items():
        content = content.replace(bad, good)

    if content != original_content:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated: {os.path.relpath(file_path, FRONTEND_DIR)}")

def main():
    for root, dirs, files in os.walk(FRONTEND_DIR):
        # Skip node_modules and .next directories
        if "node_modules" in root or ".next" in root:
            continue
        for file in files:
            if file.endswith((".tsx", ".ts", ".css")):
                process_file(os.path.join(root, file))

if __name__ == "__main__":
    main()
