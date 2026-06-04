export type SuggestedSession = {
  title: string;
  duration: string;
  location: string;
  description: string;
  exercises: { name: string; description: string }[];
};

export const suggestedSessions: Record<"yoga" | "stretch", SuggestedSession[]> =
  {
    yoga: [
      {
        title: "Wake-Up Flow",
        duration: "5 - 8 min",
        location: "floor with some space",
        description: "Gentle full-body flow ",
        exercises: [
          {
            name: "cat-cow",
            description: "Alternate arching and rounding spine",
          },
          {
            name: "downward dog",
            description:
              "Hands and feet on floor, lift hips into an inverted V to stretch back and legs",
          },
          {
            name: "low lunge",
            description: "Open hips and stretch hip flexors",
          },
          { name: "forward fold", description: "Relax upper body over legs" },
        ],
      },
      {
        title: "Office Reset",
        duration: "5 - 7 min",
        location: "chair/desk",
        description: "Posture reset and tension relief",
        exercises: [
          {
            name: "seated twist",
            description: "Rotate spine gently side to side",
          },
          {
            name: "neck stretch",
            description: "Tilt head to release neck tension",
          },
          {
            name: "side bend",
            description:
              "Reach one arm overhead and bend sideways to stretch your side body",
          },
          {
            name: "chest opener",
            description:
              "Open chest by pulling shoulders back, and link hands behind your back",
          },
        ],
      },
      {
        title: "Quick Energizer",
        duration: "6 - 10 min",
        location: "floor with some space",
        description: "Boost energy and circulation",
        exercises: [
          {
            name: "sun salutations",
            description:
              "Flow through a sequence of forward fold into a plank, and backbend movements",
          },
          { name: "plank", description: "Hold strong core and straight body" },
          {
            name: "cobra",
            description:
              "Lie on stomach and press chest up while hips stay on the floor",
          },
          {
            name: "warrior II",
            description:
              "Stand wide, bend front knee, and extend arms parallel to the floor",
          },
        ],
      },
      {
        title: "Wind-Down",
        duration: "5 - 10 min",
        location: "floor/wall with some space",
        description: "Relax and release tension",
        exercises: [
          {
            name: "child’s pose",
            description:
              "Sit hips back toward heels and rest chest down with arms forward",
          },
          {
            name: "forward fold",
            description:
              "Stand or sit and fold forward, letting head and arms hang down",
          },
          {
            name: "supine twist",
            description:
              "Lie on your back and drop knees to one side while shoulders stay down",
          },
          {
            name: "legs up wall",
            description: "Elevate legs to relax and recover",
          },
        ],
      },
      {
        title: "Desk Mobility Flow",
        duration: "5 min",
        location: "chair",
        description: "Quick mobility at your desk",
        exercises: [
          {
            name: "seated cat-cow",
            description: "Move spine forward and back seated",
          },
          {
            name: "shoulder rolls",
            description: "Circle shoulders to release tension",
          },
          {
            name: "wrist stretch",
            description: "Stretch wrists and forearms gently",
          },
          {
            name: "ankle circles",
            description: "Rotate ankles to improve mobility",
          },
        ],
      },
    ],
    stretch: [
      {
        title: "Leg Stretch",
        duration: "5 - 10 min",
        location: "standing/floor",
        description: "Lower body recovery",
        exercises: [
          { name: "hamstring stretch", description: "Stretch back of thighs" },
          {
            name: "quad stretch",
            description: "Hold foot behind to stretch thigh",
          },
          {
            name: "hip flexor stretch",
            description:
              "Step into a lunge and press hips forward to stretch front of hip",
          },
          {
            name: "calf stretch",
            description: "Step one foot back and press heel into the ground",
          },
        ],
      },
      {
        title: "Desk Stretch Routine",
        duration: "5 - 7 min",
        location: "chair/desk",
        description: "Upper body and posture",
        exercises: [
          {
            name: "neck stretch",
            description: "Tilt head to each side gently",
          },
          {
            name: "seated hamstring stretch",
            description: "Sit with one leg extended and reach toward your foot",
          },
          {
            name: "upper back stretch",
            description: "Round back and reach forward",
          },
          {
            name: "wrist stretch",
            description: "Gently pull hand to stretch wrist",
          },
        ],
      },
      {
        title: "Standing Office Stretch",
        duration: "5 min",
        location: "standing",
        description: "Quick full-body reset",
        exercises: [
          {
            name: "side bend",
            description: "Reach overhead and bend sideways",
          },
          { name: "chest opener", description: "Clasp hands and open chest" },
          {
            name: "quad stretch",
            description: "Hold foot behind to stretch thigh",
          },
          {
            name: "calf stretch",
            description: "Step back and press heel down",
          },
        ],
      },
      {
        title: "Full-Body Mobility Stretch",
        duration: "8 - 10 min",
        location: "floor",
        description: "Dynamic flexibility",
        exercises: [
          {
            name: "world’s greatest stretch",
            description: "Lunge with rotation for full body",
          },
          {
            name: "deep squat hold",
            description: "Sit low to open hips and ankles",
          },
          {
            name: "spinal rotation",
            description:
              "Turn your upper body to one side while keeping hips stable",
          },
          {
            name: "shoulder stretch",
            description: "Reach overhead to open shoulders",
          },
        ],
      },
      {
        title: "Evening Relax Stretch",
        duration: "5 - 10 min",
        location: "floor",
        description: "Calm and release",
        exercises: [
          {
            name: "knees to chest",
            description: "Hug knees to release lower back",
          },
          {
            name: "figure 4 stretch",
            description:
              "Cross ankle over opposite knee and press leg down to stretch hip",
          },
          {
            name: "butterfly stretch",
            description:
              "Sit with soles of feet together and gently press knees toward floor",
          },
          {
            name: "child’s pose",
            description:
              "Sit back on heels and lower chest toward the floor with arms extended",
          },
        ],
      },
    ],
  };
