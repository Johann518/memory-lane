# This file generates a session management secret and stores it in the .env
# file. It should only be used in development, never production.
#
# TODO: replace this file when OTHER .env variables are needed. As is the file
# is overwritten every time, which would be bad.
#
# Usage:
#   
#   ./secrets.sh <path/to/project-root>
#
# Notes:
#   
#   Do not add a trailing '/' to the project root path argument.
#
# Example: 
#
#   $ cd /path/to/project-root
#   $ ./util/secrets.sh .
# 
echo "SESSION_SECRET=$(openssl rand -base64 32)" > $1/.env
