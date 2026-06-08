import os
import json
import sys
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials

SCOPES = ['https://www.googleapis.com/auth/webmasters.readonly']

def main():
    creds_json = os.environ.get('GSC_CLIENT_SECRET_JSON')
    if not creds_json:
        print("Error: GSC_CLIENT_SECRET_JSON env var not set")
        sys.exit(1)
    
    creds_dict = json.loads(creds_json)
    
    token_file = '/root/gsc_token.json'
    creds = None
    if os.path.exists(token_file):
        creds = Credentials.from_authorized_user_file(token_file, SCOPES)
    
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_config(creds_dict, SCOPES)
            # Use console flow since we are in a CLI
            auth_url, _ = flow.authorization_url(prompt='consent')
            print(f"Please visit this URL to authorize the application: {auth_url}")
            code = input("Enter the authorization code: ")
            flow.fetch_token(code=code)
            creds = flow.credentials
            
        with open(token_file, 'w') as token:
            token.write(creds.to_json())

    service = build('searchconsole', 'v1', credentials=creds)
    site_list = service.sites().list().execute()
    print("Verified sites in GSC:")
    for site in site_list.get('siteEntry', []):
        print(f"- {site['siteUrl']}")

if __name__ == '__main__':
    main()
