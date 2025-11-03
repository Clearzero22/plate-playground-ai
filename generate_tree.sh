#!/bin/bash

# Script to generate a file tree and save it to a text file
# Usage: ./generate_tree.sh [output_file]

# Set default output file if not provided
OUTPUT_FILE="${1:-file_tree.txt}"

echo "Generating file tree for the current directory..."

# Generate the file tree, excluding common directories that are not relevant
tree -a --prune -I "node_modules|dist|build|.git|.next|__pycache__|*.pyc|vendor" . > "$OUTPUT_FILE"

echo "File tree has been saved to: $OUTPUT_FILE"

# Display the first 20 lines of the generated file as a preview
echo ""
echo "Preview of the generated file tree:"
echo "-------------------------------------"
head -20 "$OUTPUT_FILE"

echo ""
echo "Total lines in file tree: $(wc -l < "$OUTPUT_FILE")"