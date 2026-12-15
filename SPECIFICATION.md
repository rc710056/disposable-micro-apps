# The `.microapp` Open Schema (v1.0)

Every disposable decision instrument conforms to a clean, self-contained JSON structure so any AI model or lightweight frontend can render a tactile UI in milliseconds.

```json
{
  "$schema": "https://disposablemicroapps.org/schemas/microapp-v1.json",
  "version": "1.0.0",
  "id": "apartment-showdown",
  "title": "Apartment Hunt Showdown",
  "category": "Housing & Lifestyle",
  "lifespan_minutes": 8,
  "question": "Which place actually protects my money, sleep, and daily energy?",
  "criteria": [
    {
      "id": "monthly_cost",
      "label": "All-In Monthly Affordability",
      "weight": 8,
      "hint": "Rent + utilities + hidden parking/transit cost"
    }
  ],
  "options": [
    {
      "id": "opt_a",
      "name": "Sunny Studio Near Transit",
      "gut_pick": false,
      "dealbreaker_triggered": false,
      "dealbreaker_note": "",
      "scores": { "monthly_cost": 7 },
      "red_flags": ["Street noise on weekends"]
    }
  ],
  "regret_check": {
    "ten_days": "How will week-1 stress feel?",
    "ten_months": "Will the novelty fade and leave only the commute/cost?",
    "ten_years": "Will this expand or shrink my future options?"
  }
}
```
