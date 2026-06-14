import { serve } from "bun";

const getScript = (templateId: string, elementId: string) => `
    <script>$RC("${templateId}","${elementId}")</script>
`;

const firstSuspendedContent = `
    <div hidden id="S:0">
        <div style="height: 100px; background-color: #ff000030; padding: 8px;">First Suspended Content</div>
    </div>
    ${getScript("B:0", "S:0")}
`;

const secondSuspendedContent = `
    <div hidden id="S:1">
        <div style="height: 100px; background-color: #ff000030; padding: 8px;">Second Suspended Content</div>
    </div>
    ${getScript("B:1", "S:1")}
`;

const thirdSuspendedContent = `
    <div hidden id="S:2">
        <div style="height: 200px; background-color: #ff000030; padding: 8px;">
            <span>Third Suspended Content</span>
            <div id="test">1</div>
            <script>
                const test = document.getElementById("test");

                setInterval(() => {
                    test.textContent = (parseInt(test.textContent) + 1).toString();
                }, 1000);
            </script>
        </div>
    </div>
    ${getScript("B:2", "S:2")}
`;

const server = serve({
    routes: {
        "/": {
            GET: () => {
                const htmlShell = Bun.file("./index.html");

                const stream = new ReadableStream({
                    async start(controller) {
                        controller.enqueue(await htmlShell.arrayBuffer());

                        await new Promise((resolve) =>
                            setTimeout(resolve, 1000)
                        );

                        controller.enqueue(secondSuspendedContent);

                        await new Promise((resolve) =>
                            setTimeout(resolve, 1000)
                        );

                        controller.enqueue(firstSuspendedContent);

                        await new Promise((resolve) => setTimeout(resolve, 50));

                        controller.enqueue(thirdSuspendedContent);

                        controller.close();
                    },
                });

                return new Response(stream, {
                    headers: {
                        "Content-Type": "text/html",
                    },
                });
            },
        },
    },

    // Enable development mode for:
    // - Detailed error messages
    // - Hot reloading (Bun v1.2.3+ required)
    development: true,
});

console.log(`Listening on ${server.url}`);
