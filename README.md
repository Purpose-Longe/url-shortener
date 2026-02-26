# URL Shortener - Project ID: A2B4C2

## Features

A2 - One-Shot Link  
Each link works once. After the first redirect, it becomes inactive.

B4 - Browser Logger  
Each click detects whether the user is on Mobile or Desktop and stores the timestamp in UTC.

C2 - Report Card  
GET /:code/report returns JSON showing:
- Original URL
- Creation date
- Total clicks
- Device breakdown
- Deleted status

## Technical Requirements

- In-memory caching using a global object
- Buffered file saving
- UTC timestamps using toISOString()
- Status codes:
  - 201 Created
  - 302 Redirect
  - 400 Bad Request
  - 404 Not Found