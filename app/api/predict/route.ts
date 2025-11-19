
import { NextResponse } from "next/server";
import * as ort from "onnxruntime-node";
import sharp from "sharp";
import path from "path";

export async function POST(req: Request) {
    try {
        const { image } = await req.json();
        const modelPath = path.join(process.cwd(), "public", "mnist-12.onnx");
        const session = await ort.InferenceSession.create(modelPath);
        const imgBuffer = Buffer.from(
            image.replace(/^data:image\/\w+;base64,/, ""),
            "base64"
        );
        const resized = await sharp(imgBuffer)
            .resize(28, 28)
            .grayscale()
            .raw()
            .toBuffer();
        const floatArray = Float32Array.from(resized).map((x) => x / 255);
        const tensor = new ort.Tensor("float32", floatArray, [1, 1, 28, 28]);
        const results = await session.run({ Input3: tensor });
        const outputArray = Array.from(
            results.Plus214_Output_0.data as Float32Array
        );
        const prediction = outputArray.indexOf(Math.max(...outputArray));
        return NextResponse.json({ prediction });
    } catch (err: any) {
        console.error("API ERROR:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}


// import { NextResponse } from "next/server";
// import * as ort from "onnxruntime-node";
// import path from "path";

// export async function GET() {
//     try {
//         const modelPath = path.join(process.cwd(), "public", "mnist-12.onnx");
//         const session = await ort.InferenceSession.create(modelPath);

//         console.log("INPUTS:", session.inputNames);
//         console.log("OUTPUTS:", session.outputNames);

//         return NextResponse.json({
//             inputs: session.inputNames,
//             outputs: session.outputNames,
//         });
//     } catch (e: any) {
//         return NextResponse.json({ error: e.message }, { status: 500 });
//     }
// }
