import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { topic, description, numberOfSlides } = await request.json();

    if (!topic || !description || !numberOfSlides)
      throw new Error("Missing required inputs");

    const API_KEY = process.env.GOOGLE_GEMINI_API_KEY!;
    const API_URL = process.env.GOOGLE_GEMINI_API_URL!;

    const prompt = `
You are an expert educational assistant. Generate a JSON array of atleast ${numberOfSlides} slides to help a lecturer teach about "${topic}".

Each slide should have:
- a "title" string
- a "bullets" array of 3-5 clear and very detailed bullet points

Here is a description to tailor your bullets points towards:
${description}

Format your response as:
[
  {
    "title": "Slide Title",
    "bullets": ["Point 1", "Point 2"]
  },
  ...
]

Topic: ${topic}
Description: ${description}
    `.trim();

    const response = await fetch(`${API_URL}${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 32,
          topP: 1,
          maxOutputTokens: 9999,
        },
      }),
    });

    if (!response.ok) throw new Error(await response.text());

    const data = await response.json();
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content)
      throw new Error("Invalid API response format");

    const text = data.candidates[0].content.parts[0].text || "";
    const jsonMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (!jsonMatch)
      throw new Error("Could not find valid JSON in the response");

    const jsonStr = jsonMatch[0];

    return NextResponse.json({
      message: "Slides generated",
      slides: JSON.parse(jsonStr),
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { slides, topic } = await request.json();
    const pptxgen = (await import("pptxgenjs")).default;
    const pres = new pptxgen();

    // 1) Define your master once up front
    pres.defineSlideMaster({
      title: "MASTER_SLIDE",
      background: { color: "FFFFFF" },
      objects: [
        {
          text: {
            text: ` `,
            // text: `Z1 Notes`,
            options: {
              x: 0.1,
              y: "90%",
              w: "10%",
              h: 0.3,
              fontSize: 7,
              color: "696969",
              valign: "bottom",
            },
          },
        },
      ],
    });

    // 2) Create title slide using the master
    const titleSlide = pres.addSlide({ masterName: "MASTER_SLIDE" });
    pres.layout = "LAYOUT_16x9";
    pres.title = `Lecture: ${topic}`;

    titleSlide.addText(`Lecture: ${topic}`, {
      x: 0.5,
      y: 1.5,
      w: "90%",
      h: 1.5,
      fontSize: 40,
      color: "363636",
      bold: true,
      align: "center",
    });
    // titleSlide.addText("Generated with Z1 Notes", {
    //   x: 0.5,
    //   y: 3.5,
    //   w: "90%",
    //   h: 0.5,
    //   fontSize: 15,
    //   color: "696969",
    //   align: "center",
    // });

    // 3) Loop through content slides, also using the master
    slides.forEach((slide: any) => {
      const pptSlide = pres.addSlide({ masterName: "MASTER_SLIDE" });

      // Title
      pptSlide.addText(slide.title, {
        x: 0.5,
        y: 0.5,
        w: "90%",
        h: 1,
        fontSize: 30,
        color: "363636",
        bold: true,
        align: "center",
      });

      // Bullets
      if (slide.bullets?.length) {
        const bulletPoints = slide.bullets.map((text: string) => ({
          text,
          options: {
            bullet: { type: "bullet", code: "2022" },
            color: "363636",
          },
        }));
        pptSlide.addText(bulletPoints, {
          x: 0.5,
          y: 1.8,
          w: "90%",
          h: 4.5,
          fontSize: 15,
          lineSpacing: 28,
          paraSpaceAfter: 6,
          valign: "top",
          bullet: { type: "bullet", code: "2022", indent: 15 },
        });
      }
    });

    // 4) Generate the .pptx buffer
    const buffer = await pres.write({ outputType: "nodebuffer" });

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${topic
          .replace(/[^a-z0-9]/gi, "_")
          .substring(0, 50)}_Z1_Notes.pptx"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message },
      { status: 400 },
    );
  }
}
