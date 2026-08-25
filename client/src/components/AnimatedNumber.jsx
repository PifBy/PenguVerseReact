import React, { useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export const AnimatedNumber = ({ value }) => {
    const springValue = useSpring(value, {
        stiffness: 100,
        damping: 30,
        precision: 0.1
    });

    useEffect(() => {
        springValue.set(value);
    }, [value, springValue]);

    const displayValue = useTransform(springValue, (latest) =>
        Math.floor(latest).toLocaleString()
    );

    return <motion.span
            className="text-xl font-black text-white leading-none"
            >
                {displayValue}
            </motion.span>;
};