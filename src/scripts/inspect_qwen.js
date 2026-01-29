
import { Client } from "@gradio/client";

async function inspect() {
    try {
        console.log("Connecting to Qwen/Qwen3-TTS...");
        const client = await Client.connect("Qwen/Qwen3-TTS");

        console.log("\n--- API Info ---");
        const apiInfo = await client.view_api();
        console.log(JSON.stringify(apiInfo, null, 2));

        console.log("\n--- Done ---");
    } catch (error) {
        console.error("Error inspecting API:", error);
    }
}

inspect();
