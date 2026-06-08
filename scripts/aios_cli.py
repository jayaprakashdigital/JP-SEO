from openai import OpenAI
import os

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL")
)

print("\nAIOS Kimi K2 CLI Ready")
print("Type 'exit' to quit.\n")

while True:
    q = input("You: ")

    if q.lower() in ["exit", "quit"]:
        print("Goodbye.")
        break

    try:
        r = client.chat.completions.create(
            model="moonshotai/kimi-k2",
            messages=[
                {
                    "role": "user",
                    "content": q
                }
            ]
        )

        print("\nKimi:", r.choices[0].message.content)
        print("\n" + "-" * 50 + "\n")

    except Exception as e:
        print("\nError:", e)
        print("\n")
