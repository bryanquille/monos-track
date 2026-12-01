import { cn } from "../utils/cn"
import Loader from "./Loader"

interface FullScreenLoaderProps {
  text?: string
  className?: string
}

function FullScreenLoader({ text, className }: FullScreenLoaderProps) {
  return (
    <div className={cn('grid min-h-dvh w-full place-items-center', className)}>
      <Loader text={text} />
    </div>
  )
}

export default FullScreenLoader
