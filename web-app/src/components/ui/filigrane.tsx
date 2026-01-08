import React from "react";

interface FiligraneBackgroundProps {
    imageUrl: string;
    opacity?: number;
}

const FiligraneBackground: React.FC<FiligraneBackgroundProps> = (
    {
        imageUrl,
        opacity = 0.1,
    }) => {
    return (
        <div
            className="absolute inset-0 pointer-events-none"
            style={{
                backgroundImage: `url('${imageUrl}')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                opacity,
                zIndex: 0,
            }}
        />
    );
};

export default FiligraneBackground;
