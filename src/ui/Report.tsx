import { useState } from 'react';
import { sendReport } from '@/ai/client';
import { Body } from './kit';

/** Lets someone flag words the AI wrote without leaving the app. Google Play requires this. */
export function ReportLink({ scene, text }: { scene: string; text: string }) {
  const [step, setStep] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const send = async () => {
    setStep('sending');
    setStep(await sendReport(scene, text).then(() => 'sent' as const, () => 'failed' as const));
  };
  if (step === 'sent') return <Body small accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>Thank you!</Body>;
  return (
    <Body small accessibilityRole="button" onPress={step === 'sending' ? undefined : send} style={{ textDecorationLine: 'underline', paddingVertical: 12, textAlign: 'center' }}>
      {step === 'failed' ? 'Not sent. Try again' : step === 'sending' ? 'Sending…' : 'Report'}
    </Body>
  );
}
