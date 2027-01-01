import * as React from 'react';
import {cva,type VariantProps} from 'class-variance-authority';
import {cn} from '@/lib/utils';
const buttonVariants=cva('inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50',{
 variants:{variant:{default:'bg-[#071b35] text-white hover:bg-[#174b96]',gold:'bg-[#e1b660] text-[#12233a] hover:bg-[#efc77a]',outline:'border border-current'},size:{default:'px-4 py-3',sm:'px-3 py-2'}},defaultVariants:{variant:'default',size:'default'}
});
export function Button({className,variant,size,...props}:React.ButtonHTMLAttributes<HTMLButtonElement>&VariantProps<typeof buttonVariants>){return <button className={cn(buttonVariants({variant,size}),className)} {...props}/>}
export {buttonVariants};
