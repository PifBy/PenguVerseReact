import React from 'react';

const PenguinAssembler = ({ dna, className = "" }) => {
    if (!dna) return null;
    const [bg, body, jacket, glasses] = dna.split('|');

    const getPath = (folder, file) => `/assets/layers/${folder}/${file}.png`;

    return (
        <div className={`relative w-[500px] h-[700px] overflow-hidden rounded-3xl ${className}`}>
            <img
                src={getPath('background', bg)}
                className="absolute inset-0 z-0 w-full h-full object-cover"
                alt="Background"
            />
            <img
                src={getPath('penguin', body)}
                className="absolute inset-0 z-10 w-full h-full object-contain"
                alt="Body"
            />
            <img
                src={getPath('jacket', jacket)}
                className="absolute inset-0 z-20 w-full h-full object-contain"
                alt="Jacket"
            />
            <img
                src={getPath('sunglasses', glasses)}
                className="absolute inset-0 z-30 w-full h-full object-contain"
                alt="Sunglasses"
            />
        </div>
    );
};

export default PenguinAssembler;