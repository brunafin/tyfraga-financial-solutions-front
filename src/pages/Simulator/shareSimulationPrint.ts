import { toBlob } from "html-to-image";

export const captureSimulationPrint = async (element: HTMLElement) => {
    await document.fonts.ready;

    const width = Math.ceil(element.getBoundingClientRect().width);
    const height = Math.ceil(element.getBoundingClientRect().height);

    const blob = await toBlob(element, {
        backgroundColor: "#ffffff",
        pixelRatio: 2,
        cacheBust: true,
        width,
        height,
        style: {
            width: `${width}px`,
            maxWidth: `${width}px`,
        },
    });

    if (!blob) {
        throw new Error("Não foi possível gerar o print");
    }

    return new File([blob], "simulacao.png", { type: "image/png" });
};

export const shareSimulationPrint = async (file: File, fallbackText: string) => {
    const shareData = {
        files: [file],
        title: "Resultado da simulação",
        text: fallbackText,
    };

    if (navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        return;
    }

    if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
            files: [file],
            title: "Resultado da simulação",
        });
        return;
    }

    const imageUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(imageUrl);

    window.open(
        `https://wa.me/?text=${encodeURIComponent(fallbackText)}`,
        "_blank",
        "noopener,noreferrer"
    );
};
