// "use client";
import { toast } from "sonner";
import type { Slide } from "./types";

// export async function exportToPPTX(slides: Slide[], topic: string) {
//   if (typeof window === "undefined") return;
//   const pptxgen = (await import("pptxgenjs")).default;
//   try {
//     const pres = new pptxgen();

//     pres.layout = "LAYOUT_16x9";
//     pres.title = `Lecture: ${topic}`;

//     const titleSlide = pres.addSlide();

//     titleSlide.addText(`Lecture: ${topic}`, {
//       x: 0.5,
//       y: 1.5,
//       w: "90%",
//       h: 1.5,
//       fontSize: 40,
//       color: "363636",
//       bold: true,
//       align: "center",
//     });

//     titleSlide.addText("Generated with Z1 Notes", {
//       x: 0.5,
//       y: 3.5,
//       w: "90%",
//       h: 0.5,
//       fontSize: 15,
//       color: "696969",
//       align: "center",
//     });

//     slides.forEach((slide) => {
//       const pptSlide = pres.addSlide();

//       pptSlide.addText(slide.title, {
//         x: 0.5,
//         y: 0.5,
//         w: "90%",
//         h: 1,
//         fontSize: 30,
//         color: "363636",
//         bold: true,
//         align: "center",
//       });

//       if (slide.bullets && slide.bullets.length > 0) {
//         const bulletPoints = slide.bullets.map((bullet) => ({
//           text: bullet,
//           options: {
//             bullet: { type: "bullet", code: "2022" },
//             color: "363636",
//             breakLine: true,
//           },
//         }));

//         pptSlide.addText(bulletPoints, {
//           x: 0.5,
//           y: 1.8,
//           w: "90%",
//           h: 4.5,
//           fontSize: 15,
//           color: "363636",
//           bullet: {
//             type: "bullet",
//             code: "2022",
//             indent: 15,
//           },
//           lineSpacing: 28,
//           paraSpaceAfter: 6,
//           valign: "top",
//         });
//       }
//     });

//     pres.defineSlideMaster({
//       title: "MASTER_SLIDE",
//       background: { color: "FFFFFF" },
//       objects: [
//         {
//           text: {
//             text: "Slide {slideNum} of {totalSlides}",
//             options: {
//               x: 0.1,
//               y: "90%",
//               w: "10%",
//               h: 0.3,
//               fontSize: 10,
//               color: "696969",
//               valign: "bottom",
//             },
//           },
//         },
//       ],
//     });

//     pres.slides.forEach((slide) => {
//       slide.masterName = "MASTER_SLIDE";
//     });

//     const safeFilename = `${topic.replace(/[^a-z0-9]/gi, "_").substring(0, 50)}_Z1 Notes.pptx`;
//     pres.writeFile({ fileName: safeFilename });
//   } catch (error) {
//     toast.error(
//       (error as Error).message ||
//         "Failed to export presentation. Please try again.",
//     );
//   }
// }

export async function exportToPPTX(slides: Slide[], topic: string) {
  try {
    const response = await fetch("/api", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slides, topic }),
    });

    if (!response.ok) throw new Error("Failed to generate presentation");

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${topic.replace(/[^a-z0-9]/gi, "_")}_Z1_Notes.pptx`;
    anchor.click();

    window.URL.revokeObjectURL(url);
    toast.success("Presentation downloaded successfully.");
  } catch (error) {
    toast.error(
      (error as Error).message ||
        "Failed to export presentation. Please try again.",
    );
  }
}
