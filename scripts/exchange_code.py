import json, requests

CODE = "4/0AeoWuM_eDJLRmutR1HS7Y8ZUZ86nmXOz9KGgX0rq6Vq0e_rGAtI1KEHM_-7pVf59TkRpQg"
CLIENT_SECRET = "d-FL95Q19q7MQmFpd7hHD0Ty"

with open("/root/pkce_state.json") as f:
    state = json.load(f)

r = requests.post("https://oauth2.googleapis.com/token", data={
    "code": CODE,
    "client_id": state["client_id"],
    "client_secret": CLIENT_SECRET,
    "redirect_uri": state["redirect_uri"],
    "grant_type": "authorization_code",
    "code_verifier": state["code_verifier"],
})
data = r.json()
if "access_token" in data:
    with open("/root/webmasters_token.json", "w") as f:
        json.dump(data, f)
    print("Token obtained successfully")
else:
    print("FAILED:", json.dumps(data, indent=2))
