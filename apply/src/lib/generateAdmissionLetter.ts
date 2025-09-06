import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function generateAdmissionLetter(
  studentName: string,
  pictureUrl: string,
  sessionName: string,
  degreeType: string,
  departmentName: string,
  facultyName: string,
  programName: string,
  noYears: string,
  registrarsName: string,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);

  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBoldFont = await pdfDoc.embedFont(
    StandardFonts.TimesRomanBold,
  );
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();

  const black = rgb(0, 0, 0);
  const gray = rgb(0.3, 0.3, 0.3);
  const lightGray = rgb(0.8, 0.8, 0.8);

  await addWatermark(pdfDoc, page, width, height);

  addHeader(
    page,
    width,
    height,
    helveticaBoldFont,
    timesRomanFont,
    black,
    gray,
  );

  addContactInfo(page, height, timesRomanFont, black);

  await addStudentPhoto(page, pictureUrl, width, height, timesRomanFont, black);

  addDateAndStudentInfo(
    page,
    studentName,
    height,
    timesRomanFont,
    helveticaBoldFont,
    black,
  );

  addLetterContent(
    page,
    studentName,
    width,
    height,
    timesRomanFont,
    timesRomanBoldFont,
    helveticaBoldFont,
    black,
    sessionName,
    degreeType,
    departmentName,
    facultyName,
    programName,
    noYears,
    registrarsName,
  );

  addRegistrationDetails(page, width, height, timesRomanFont, black);

  addSignature(
    page,
    width,
    height,
    timesRomanFont,
    helveticaBoldFont,
    black,
    gray,
    registrarsName,
  );

  return await pdfDoc.save();
}

async function addWatermark(
  pdfDoc: any,
  page: any,
  width: number,
  height: number,
) {
  // Watermark Must Be JPG
  const watermarkResponse = await fetch(process.env.NEXT_PUBLIC_SCHOOL_LOGO!);
  if (watermarkResponse.ok) {
    const watermarkBytes = await watermarkResponse.arrayBuffer();
    const watermarkUint8Array = new Uint8Array(watermarkBytes);
    const watermarkImage = await pdfDoc.embedJpg(watermarkUint8Array);

    const watermarkDims = watermarkImage.scale(0.8);
    page.drawImage(watermarkImage, {
      x: (width - watermarkDims.width) / 2,
      y: (height - watermarkDims.height) / 2,
      width: watermarkDims.width,
      height: watermarkDims.height,
      opacity: 0.3,
    });

    page.drawText("AUTHENTIC", {
      x: width / 2 - 125,
      y: height / 2 - 125,
      size: 64,
      font: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
      color: rgb(0.9, 0.9, 0.9),
      opacity: 0.5,
      rotate: { type: "degrees", angle: 45 },
    });
  }
}

function addHeader(
  page: any,
  width: number,
  height: number,
  helveticaBoldFont: any,
  timesRomanFont: any,
  black: any,
  gray: any,
) {
  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || "";
  const textWidth = schoolName.length * 25 * 0.5;

  page.drawText(schoolName, {
    x: (width - textWidth) / 2,
    y: height - 80,
    size: 25,
    font: helveticaBoldFont,
    color: black,
  });

  // Office designation
  page.drawText("(OFFICE OF THE REGISTRAR)", {
    x: 200,
    y: height - 100,
    size: 12,
    font: helveticaBoldFont,
    color: black,
  });
}

// Contact information
function addContactInfo(
  page: any,
  height: number,
  timesRomanFont: any,
  black: any,
) {
  const contactY = height - 120;
  const contactInfo = [
    `Tel: ${process.env.NEXT_PUBLIC_SCHOOL_PHONE}`,
    // "08033145354",
    // "Fax: 09-2349156",
    "Email:",
    "registrar@edu.edu.ng",
    "Website: www.rsu.edu.ng",
  ];

  contactInfo.forEach((info, index) => {
    page.drawText(info, {
      x: 50,
      y: contactY - index * 12,
      size: 8,
      font: timesRomanFont,
      color: black,
    });
  });
}

// Helper function to add student photo
async function addStudentPhoto(
  page: any,
  pictureUrl: string,
  width: number,
  height: number,
  timesRomanFont: any,
  black: any,
) {
  const imageResponse = await fetch(pictureUrl);

  if (imageResponse.ok) {
    const imageBytes = await imageResponse.arrayBuffer();
    const uint8Array = new Uint8Array(imageBytes);
    let image;
    const contentType = imageResponse.headers.get("content-type");

    if (contentType?.includes("png")) {
      image = await page.doc.embedPng(uint8Array);
    } else {
      image = await page.doc.embedJpg(uint8Array);
    }

    // const imageDims = image.scale(0.25);
    page.drawImage(image, {
      x: width - 150,
      y: height - 200,
      width: 150,
      height: 150,
    });

    // page.drawText("REG. NUMBER: 2024003221063", {
    //   x: width - 150,
    //   y: height - 210,
    //   size: 8,
    //   font: timesRomanFont,
    //   color: black,
    // });
    // page.drawText("EXAM NUMBER: C1934161", {
    //   x: width - 150,
    //   y: height - 225,
    //   size: 8,
    //   font: timesRomanFont,
    //   color: black,
    // });
  }
}

function addDateAndStudentInfo(
  page: any,
  studentName: string,
  height: number,
  timesRomanFont: any,
  helveticaBoldFont: any,
  black: any,
) {
  const currentDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  page.drawText(`Date Printed: ${currentDate}`, {
    x: 50,
    y: height - 210,
    size: 10,
    font: timesRomanFont,
    color: black,
  });

  page.drawText(studentName.toUpperCase(), {
    x: 50,
    y: height - 230,
    size: 12,
    font: helveticaBoldFont,
    color: black,
  });

  page.drawText(`Dear ${studentName.split(" ")[0]},`, {
    x: 50,
    y: height - 270,
    size: 12,
    font: timesRomanFont,
    color: black,
  });
}

function addLetterContent(
  page: any,
  studentName: string,
  width: number,
  height: number,
  timesRomanFont: any,
  timesRomanBoldFont: any,
  helveticaBoldFont: any,
  black: any,
  sessionName: string,
  degreeType: string,
  departmentName: string,
  facultyName: string,
  programName: string,
  noYears: string,
  registrarsName: string,
) {
  page.drawText(
    `LETTER OF ADMISSION INTO ${process.env.NEXT_PUBLIC_SCHOOL_NAME!.toUpperCase()}`,
    {
      x: 50,
      y: height - 300,
      size: 12,
      font: helveticaBoldFont,
      color: black,
    },
  );
  page.drawText(`FOR ${sessionName} SESSION`, {
    x: 50,
    y: height - 320,
    size: 12,
    font: helveticaBoldFont,
    color: black,
  });

  let currentY = height - 350;
  page.drawText(
    `I am delighted to inform you that you have been admitted to ${process.env.NEXT_PUBLIC_SCHOOL_NAME!.toUpperCase()}`,
    {
      x: 50,
      y: currentY,
      size: 10,
      font: timesRomanFont,
      color: black,
    },
  );
  currentY -= 15;
  page.drawText(
    `to study a ${degreeType} programme in ${departmentName} with the following details:`,
    {
      x: 50,
      y: currentY,
      size: 10,
      font: timesRomanFont,
      color: black,
    },
  );

  // Details section
  currentY -= 25;
  page.drawText(`Faculty: ${facultyName}`, {
    x: 50,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });
  page.drawText(`Degree: ${programName}`, {
    x: 300,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });

  currentY -= 15;
  page.drawText(`Department: ${departmentName}`, {
    x: 50,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });
  page.drawText(`Duration: ${noYears}`, {
    x: 300,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });
}

function addRegistrationDetails(
  page: any,
  width: number,
  height: number,
  timesRomanFont: any,
  black: any,
) {
  let currentY = height - 425;
  page.drawText("Please note the following registration requirements:", {
    x: 50,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });

  currentY -= 20;
  const details = [
    "1. You have paid the acceptance fee and your admission is confirmed.",
    "2. On arrival for registration, present all original certificates for verification.",
    "3. Complete payment of school fees as published before the registration deadline.",
    "4. Any falsification of documents will lead to cancellation of admission.",
  ];

  details.forEach((text) => {
    page.drawText(text, {
      x: 50,
      y: currentY,
      size: 9,
      font: timesRomanFont,
      color: black,
    });
    currentY -= 18;
  });
}

async function addSignature(
  page: any,
  width: number,
  height: number,
  timesRomanFont: any,
  helveticaBoldFont: any,
  black: any,
  gray: any,
  registrarsName: string,
) {
  let currentY = height - 650;

  page.drawText("Sincerely Yours,", {
    x: 50,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });

  currentY -= 15;
  page.drawText(registrarsName, {
    x: 50,
    y: currentY,
    size: 10,
    font: helveticaBoldFont,
    color: black,
  });
  currentY -= 15;
  page.drawText("Registrar", {
    x: 50,
    y: currentY,
    size: 10,
    font: timesRomanFont,
    color: black,
  });

  currentY -= 15;
  // Signature
  try {
    // TODO: Signature is not appearing
    const imageResponse = await fetch(
      "https://ik.imagekit.io/gamxskp1q/tedum%20signature.png",
    );
    if (imageResponse.ok) {
      const imageBytes = await imageResponse.arrayBuffer();
      const uint8Array = new Uint8Array(imageBytes);
      let image;
      const contentType = imageResponse.headers.get("content-type");
      if (contentType?.includes("png")) {
        image = await page.doc.embedPng(uint8Array);
      } else {
        image = await page.doc.embedJpg(uint8Array);
      }
      // const imageDims = image.scale(0.25);
      page.drawImage(image, {
        x: 50,
        y: currentY,
        width: 100,
        height: 70,
      });
      // console.log("signature drawn");
      // console.log("page", page);
    }
  } catch (error) {
    console.log("Image Loading Error", error);
  }
}
