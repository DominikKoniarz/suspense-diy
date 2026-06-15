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
            <span>Third Suspended Content with a JS script</span>
            <div id="counter">1</div>
            <script>
                const counter = document.getElementById("counter");

                let count = 1;

                counter.textContent = count.toString();

                const incrementButton = document.createElement("button");
                incrementButton.textContent = "Increment";
                incrementButton.addEventListener("click", () => {
                    count++;
                    counter.textContent = count.toString();
                });
                counter.insertAdjacentElement("afterend", incrementButton);

                const decrementButton = document.createElement("button");
                decrementButton.textContent = "Decrement";
                decrementButton.addEventListener("click", () => {
                    count--;
                    counter.textContent = count.toString();
                });
                counter.insertAdjacentElement("afterend", decrementButton);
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
