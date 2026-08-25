import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../utils/axios';

import { TonConnectButton, useTonConnectUI, useTonAddress } from "@tonconnect/ui-react";

const PACKAGES = [
    { id: 1, dfo: 1,   price: 0.02,  tonPrice: 0.01,  bonus: null,   tag: null },
    { id: 2, dfo: 5,   price: 0.07,  tonPrice: 0.05, bonus: null,  tag: null },
    { id: 3, dfo: 15,  price: 0.21, tonPrice: 0.15,  bonus: null, tag: '🔥 POPULAR' },
    { id: 4, dfo: 50,  price: 0.67, tonPrice: 0.50,  bonus: null, tag: '💎 BEST VALUE' },
    { id: 5, dfo: 100, price: 1.33, tonPrice: 1,  bonus: null, tag: '👑 WHALE' },
];

const PAYMENT_METHODS = [
    { id: 'card',   label: 'Card',   icon: '💳' },
    { id: 'crypto', label: 'Crypto', icon: '⛓️' },
    { id: 'ton',    label: 'TON',    icon: '💎' },
];

const Spinner = () => (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
    </svg>
);

const CardForm = ({ pkg, onSuccess }) => {
    const [fields, setFields] = useState({ number: '', expiry: '', cvv: '', name: '' });
    const [loading, setLoading] = useState(false);

    const fmt = {
        number: v => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(),
        expiry: v => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0,2)+'/'+d.slice(2) : d; },
        cvv:  v => v.replace(/\D/g, '').slice(0, 3),
        name: v => v,
    };
    const handle = (k, v) => setFields(f => ({ ...f, [k]: fmt[k](v) }));
    const ready = fields.number.replace(/\s/g,'').length === 16 && fields.expiry.length === 5 && fields.cvv.length === 3 && fields.name.length > 2;
    const submit = () => { setLoading(true); setTimeout(() => { setLoading(false); onSuccess(); }, 2200); };

    return (
        <div className="space-y-3">
            <div>
                <label className="text-[10px] uppercase font-black text-white/40 tracking-widest">Card Number</label>
                <input value={fields.number} onChange={e => handle('number', e.target.value)} placeholder="0000 0000 0000 0000"
                       className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-purple-500/60 transition-all"/>
            </div>
            <div className="flex gap-3">
                <div className="flex-1">
                    <label className="text-[10px] uppercase font-black text-white/40 tracking-widest">Expiry</label>
                    <input value={fields.expiry} onChange={e => handle('expiry', e.target.value)} placeholder="MM/YY"
                           className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-purple-500/60 transition-all"/>
                </div>
                <div className="flex-1">
                    <label className="text-[10px] uppercase font-black text-white/40 tracking-widest">CVV</label>
                    <input value={fields.cvv} onChange={e => handle('cvv', e.target.value)} placeholder="•••" type="password"
                           className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-purple-500/60 transition-all"/>
                </div>
            </div>
            <div>
                <label className="text-[10px] uppercase font-black text-white/40 tracking-widest">Cardholder Name</label>
                <input value={fields.name} onChange={e => handle('name', e.target.value)} placeholder="JOHN DOE"
                       className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white font-mono text-sm uppercase focus:outline-none focus:border-purple-500/60 transition-all"/>
            </div>
            <button onClick={submit} disabled={!ready || loading}
                    className={`w-full py-3 rounded-2xl font-black uppercase text-sm transition-all mt-2 ${ready && !loading ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-white/5 text-white/20 cursor-not-allowed'}`}>
                {loading ? <span className="flex items-center justify-center gap-2"><Spinner/>Processing...</span> : `Pay $${pkg.price}`}
            </button>
            <p className="text-center text-white/20 text-[10px] font-black uppercase tracking-widest">🔒 Demo only · No real charges</p>
        </div>
    );
};

const CryptoForm = ({ pkg, onSuccess }) => {
    const [copied, setCopied] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [loading, setLoading] = useState(false);

    return (
        <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="w-28 h-28 mx-auto mb-3 bg-white rounded-xl p-2">
                    <div className="w-full h-full grid grid-cols-8 gap-px">
                        {Array.from({ length: 64 }, (_, i) => (
                            <div key={i} className={`rounded-[1px] ${(i*7+i)%3===0 ? 'bg-black' : 'bg-white'}`}/>
                        ))}
                    </div>
                </div>
                <p className="text-white font-black text-lg">${pkg.price} <span className="text-white/40 text-sm">USDT</span></p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-white/50 font-mono text-xs truncate">0x4F3a...d92B1C</span>
                <button onClick={() => { setCopied(true); setTimeout(()=>setCopied(false),2000); }}
                        className="text-purple-400 text-xs font-black uppercase shrink-0 hover:text-purple-300 transition-all">
                    {copied ? '✓ Copied' : 'Copy'}
                </button>
            </div>
            <label className="flex items-center gap-3 cursor-pointer" onClick={() => setConfirmed(c => !c)}>
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${confirmed ? 'bg-purple-600 border-purple-600' : 'border-white/20'}`}>
                    {confirmed && <span className="text-white text-xs">✓</span>}
                </div>
                <span className="text-white/50 text-xs">I've sent the payment</span>
            </label>
            <button onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); onSuccess(); }, 2500); }}
                    disabled={!confirmed || loading}
                    className={`w-full py-3 rounded-2xl font-black uppercase text-sm transition-all ${confirmed && !loading ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-white/5 text-white/20 cursor-not-allowed'}`}>
                {loading ? <span className="flex items-center justify-center gap-2"><Spinner/>Verifying...</span> : 'Confirm Payment'}
            </button>
            <p className="text-center text-white/20 text-[10px] font-black uppercase tracking-widest">🔒 Demo only · No real charges</p>
        </div>
    );
};

const TonForm = ({ pkg, onSuccess }) => {
    const [tonConnectUI] = useTonConnectUI();
    const walletAddress = useTonAddress();

    const [order, setOrder] = useState(null);
    const [step, setStep] = useState('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [pollCount, setPollCount] = useState(0);

    const createOrder = async () => {
        setStep('creating');
        try {
            const { data } = await axios.post('/ton/create-order', { packageId: pkg.id });
            setOrder(data);
            setStep('waiting_tx');
        } catch (e) {
            setErrorMsg(e.response?.data?.message || 'Failed to create order');
            setStep('error');
        }
    };

    const sendTransaction = async () => {
        if (!order) return;
        try {
            const nanotons = Math.floor(order.tonAmount * 1e9).toString();
            await tonConnectUI.sendTransaction({
                validUntil: Math.floor(Date.now() / 1000) + 300,
                messages: [{
                    address: order.receiverAddress,
                    amount: nanotons,
                }],
            });

            setStep('verifying');
            setPollCount(0);
        } catch (e) {
            if (e?.message?.includes('User rejects') || e?.code === 300) {
                setStep('waiting_tx');
            } else {
                setErrorMsg('Transaction failed: ' + (e?.message || 'unknown'));
                setStep('error');
            }
        }
    };

    useEffect(() => {
        if (step !== 'verifying') return;
        if (pollCount >= 20) {
            setErrorMsg('Not confirmed after 60s. Check your wallet and try again.');
            setStep('error');
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const { data } = await axios.post('/ton/verify-payment');
                if (data.status === 'success') {
                    onSuccess(data);
                } else {
                    setPollCount(c => c + 1);
                }
            } catch (e) {
                setErrorMsg(e.response?.data?.message || 'Verification failed');
                setStep('error');
            }
        }, 3000);
        return () => clearTimeout(timer);
    }, [step, pollCount]);

    const reset = () => { setStep('idle'); setOrder(null); setErrorMsg(''); setPollCount(0); };

    return (
        <div className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-5 text-center">
                <div className="text-4xl mb-2">💎</div>
                <p className="text-white font-black text-2xl">{order?.tonAmount ?? pkg.tonPrice} <span className="text-blue-400">TON</span></p>
                <p className="text-white/30 text-xs mt-1">= {pkg.dfo} $DFO {pkg.bonus && <span className="text-green-400">{pkg.bonus}</span>}</p>
            </div>

            {step === 'idle' && (
                !walletAddress ? (
                    <div className="flex flex-col items-center gap-3">
                        <p className="text-white/40 text-xs text-center">Connect your TON wallet first</p>
                        <TonConnectButton />
                    </div>
                ) : (
                    <button onClick={createOrder}
                            className="w-full py-3 rounded-2xl font-black uppercase text-sm bg-blue-500 hover:bg-blue-400 text-white transition-all">
                        Continue →
                    </button>
                )
            )}

            {step === 'creating' && (
                <div className="flex items-center justify-center gap-2 py-3 text-white/50 text-sm">
                    <Spinner/> Creating order...
                </div>
            )}

            {step === 'waiting_tx' && order && (
                <div className="space-y-3">
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3 text-center">
                        <p className="text-yellow-400 text-[10px] font-black uppercase tracking-widest mb-1">⚠️ Memo — include in tx comment</p>
                        <p className="text-white font-mono font-black text-lg tracking-widest">{order.memo}</p>
                    </div>
                    {walletAddress ? (
                        <button onClick={sendTransaction}
                                className="w-full py-3 rounded-2xl font-black uppercase text-sm bg-blue-500 hover:bg-blue-400 text-white transition-all">
                            Open Wallet & Pay {order.tonAmount} TON
                        </button>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <p className="text-white/40 text-xs">Wallet disconnected</p>
                            <TonConnectButton />
                        </div>
                    )}
                </div>
            )}

            {step === 'verifying' && (
                <div className="text-center py-3 space-y-2">
                    <div className="flex items-center justify-center gap-2 text-blue-400 font-black text-sm">
                        <Spinner/> Checking blockchain...
                    </div>
                    <p className="text-white/30 text-xs">Up to 60 seconds</p>
                    <div className="w-full bg-white/5 rounded-full h-1 mt-2">
                        <div className="bg-blue-500 h-1 rounded-full transition-all duration-300" style={{ width: `${(pollCount/20)*100}%` }}/>
                    </div>
                </div>
            )}

            {step === 'error' && (
                <div className="space-y-3">
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                        <p className="text-red-400 text-sm font-black">{errorMsg}</p>
                    </div>
                    <button onClick={reset}
                            className="w-full py-2 rounded-xl text-xs font-black uppercase bg-white/5 hover:bg-white/10 text-white/50 transition-all">
                        Try Again
                    </button>
                </div>
            )}

            {walletAddress && !['verifying'].includes(step) && (
                <div className="flex items-center justify-between pt-1 px-1">
                    <span className="text-white/25 text-xs font-mono">{walletAddress.slice(0,8)}...{walletAddress.slice(-4)}</span>
                    <TonConnectButton />
                </div>
            )}
        </div>
    );
};

const SuccessScreen = ({ pkg, onClose }) => (
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center justify-center py-6 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 0.1, duration: 0.5 }} className="text-7xl mb-4">🎉</motion.div>
        <h3 className="text-white font-black text-2xl mb-2">Payment Successful!</h3>
        <p className="text-white/50 text-sm mb-1">You received</p>
        <p className="text-purple-400 font-black text-4xl mb-1">+{pkg.dfo} <span className="text-2xl">$DFO</span></p>
        {pkg.bonus && <p className="text-green-400 text-xs font-black uppercase mb-4">Bonus {pkg.bonus} applied!</p>}
        <button onClick={onClose} className="px-8 py-3 rounded-2xl font-black uppercase text-sm bg-purple-600 hover:bg-purple-500 text-white transition-all">
            Awesome!
        </button>
    </motion.div>
);

const DFOShopModal = ({ onClose, onSuccess, initialPackage = null }) => {
    const [step, setStep] = useState(initialPackage ? 'payment' : 'packages');
    const [selectedPkg, setSelectedPkg] = useState(initialPackage);
    const [payMethod, setPayMethod] = useState('card');

    const handleSuccess = (data) => {
        setStep('success');
        onSuccess?.(selectedPkg, data);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
                    onClick={e => e.target === e.currentTarget && onClose()}>
            <motion.div initial={{ scale: 0.92, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.92, opacity: 0, y: 20 }}
                        className="w-full max-w-md bg-[#0e0e1a] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">

                <div className="relative px-6 pt-6 pb-4 border-b border-white/5">
                    <div className="flex items-center justify-between">
                        <div>
                            {step === 'payment' && (
                                <button onClick={() => setStep('packages')}
                                        className="text-white/40 hover:text-white text-xs font-black uppercase tracking-widest transition-all mb-1 flex items-center gap-1">
                                    ← Back
                                </button>
                            )}
                            <h2 className="text-white font-black text-xl">
                                {step === 'packages' && '🟣 Get DFO'}
                                {step === 'payment'  && `Pay — ${selectedPkg?.dfo} $DFO`}
                                {step === 'success'  && 'Done!'}
                            </h2>
                            {step === 'packages' && <p className="text-white/30 text-xs mt-0.5">Premium currency · Used on marketplace</p>}
                        </div>
                        <button onClick={onClose}
                                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all">
                            ✕
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {step === 'packages' && (
                        <div className="space-y-2">
                            {PACKAGES.map(pkg => (
                                <motion.button key={pkg.id} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                                               onClick={() => { setSelectedPkg(pkg); setStep('payment'); }}
                                               className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border transition-all
                                        ${pkg.tag === '🔥 POPULAR' ? 'bg-purple-600/20 border-purple-500/50 hover:bg-purple-600/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">🟣</span>
                                        <div className="text-left">
                                            <p className="text-white font-black text-base leading-none">{pkg.dfo} <span className="text-purple-400 text-sm">$DFO</span></p>
                                            {pkg.tag && <p className="text-[10px] font-black uppercase text-purple-400 mt-0.5">{pkg.tag}</p>}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-white font-black">${pkg.price}</p>
                                        <p className="text-blue-400 text-[10px] font-black">{pkg.tonPrice} TON</p>
                                        {pkg.bonus && <p className="text-green-400 text-[10px] font-black uppercase">{pkg.bonus}</p>}
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    )}

                    {step === 'payment' && selectedPkg && (
                        <div>
                            <div className="flex items-center justify-between mb-5 px-1">
                                <span className="text-white/40 text-xs font-black uppercase">You get</span>
                                <span className="text-purple-400 font-black">
                                    {selectedPkg.dfo} $DFO {selectedPkg.bonus && <span className="text-green-400 text-xs ml-1">{selectedPkg.bonus}</span>}
                                </span>
                            </div>
                            <div className="flex gap-2 mb-5">
                                {PAYMENT_METHODS.map(m => (
                                    <button key={m.id} onClick={() => setPayMethod(m.id)}
                                            className={`flex-1 py-2 rounded-xl text-xs font-black uppercase transition-all flex flex-col items-center justify-center gap-0.5
                                            ${payMethod === m.id ? 'bg-white text-black' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                                        <span>{m.icon} {m.label}</span>
                                        {m.id === 'ton' && <span className={`text-[8px] font-black ${payMethod === 'ton' ? 'text-blue-500' : 'text-blue-400'}`}>REAL</span>}
                                        {m.id !== 'ton' && <span className={`text-[8px] font-black ${payMethod === m.id ? 'text-gray-400' : 'text-white/20'}`}>DEMO</span>}
                                    </button>
                                ))}
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.div key={payMethod} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }}>
                                    {payMethod === 'card'   && <CardForm   pkg={selectedPkg} onSuccess={handleSuccess} />}
                                    {payMethod === 'crypto' && <CryptoForm pkg={selectedPkg} onSuccess={handleSuccess} />}
                                    {payMethod === 'ton'    && <TonForm    pkg={selectedPkg} onSuccess={handleSuccess} />}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    )}

                    {step === 'success' && selectedPkg && (
                        <SuccessScreen pkg={selectedPkg} onClose={onClose} />
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default DFOShopModal;