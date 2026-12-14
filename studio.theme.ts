import {defineTheme} from '@astryxdesign/core/theme'
import {butterTheme} from '@astryxdesign/theme-butter'
const ink='#1d1b19',paper='#f8f6f2',surface='#fffefa',muted='#48423d',accent='#ad431e',dark='#211f1e',light='#f6efe7',orange='#e97b4c'
export const studioTheme=defineTheme({name:'studio',extends:butterTheme,tokens:{
 '--color-background-body':[paper,dark],'--color-background-surface':[surface,dark],'--color-background-muted':['#ede4d9',ink],
 '--color-text-primary':[ink,light],'--color-text-secondary':[muted,light],'--color-accent':[accent,orange],'--color-on-accent':[surface,ink],'--color-border':['#d9cec3',muted],
 '--font-family-body':'"Manrope Variable",sans-serif','--font-family-heading':'"Oswald Variable",sans-serif'
}})