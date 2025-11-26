import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const SCORING_RUBRIC = `
Evaluate the dental receptionist's performance based on the following criteria.
For each criterion, assign a score from 0 to 10 and provide a brief justification.

1. **Greeting & Tone**: Was the greeting professional, warm, and welcoming? Did they state the practice name?
2. **Empathy & Connection**: Did they listen to the patient's concerns (hesitation about cost/insurance)? Did they sound robotic or genuine?
3. **Insurance Handling**: Did they correctly identify if they take Delta Dental (based on the call context)? Did they explain benefits clearly?
4. **Scheduling Efficiency**: Did they offer a specific time slot? Did they guide the patient towards booking?
5. **Objection Handling**: How did they handle the "check my schedule" objection? Did they try to create urgency or value?

Output JSON format:
{
  "scores": {
    "greeting": number,
    "empathy": number,
    "insurance": number,
    "scheduling": number,
    "objection_handling": number
  },
  "overall_score": number, // Average of above
  "summary": "string",
  "strengths": ["string"],
  "improvements": ["string"]
}
`;

export async function scoreCall(transcript: string) {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are an expert dental practice consultant evaluating a phone call." },
                { role: "user", content: `Here is the transcript of a new patient call:\n\n${transcript}\n\n${SCORING_RUBRIC}` }
            ],
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(response.choices[0].message.content || "{}");
        return result;
    } catch (error) {
        console.error("Error scoring call:", error);
        return null;
    }
}
