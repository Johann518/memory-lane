import sqlite3

# Create/connect to database in relevant directory
conn = sqlite3.connect('lux.sqlite')

# Read the SQL file
with open('migrations/init.sql', 'r') as sql_file:
    sql_script = sql_file.read()

# Execute the SQL
conn.executescript(sql_script)
conn.commit()
conn.close()