import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, Mail } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Button, Card } from '@/components/ui'
import { getErrorMessage } from '@/lib/utils'

export function InvitationPage() {
  const token = new URLSearchParams(location.search).get('token'); const navigate = useNavigate(); const { profile, isLoading } = useAuth()
  const accept = useMutation({ mutationFn: api.projects.acceptInvite, onSuccess: (project) => { toast.success('Bạn đã tham gia project'); navigate(`/projects/${project.id}`) }, onError: (error) => toast.error(getErrorMessage(error)) })
  if (isLoading) return null
  return <main className="grid min-h-dvh place-items-center bg-background p-4"><Card className="w-full max-w-md p-7 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Mail className="size-7" /></span><h1 className="mt-5 text-2xl font-bold">Lời mời tham gia project</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">{profile ? 'Xác nhận để tham gia project bằng tài khoản hiện tại.' : 'Bạn cần đăng nhập đúng email được mời trước khi xác nhận.'}</p>{!token ? <p className="mt-5 rounded-xl bg-danger/10 p-3 text-sm text-danger">Liên kết lời mời không hợp lệ hoặc đã thiếu mã token.</p> : profile ? <Button className="mt-6 w-full" loading={accept.isPending} onClick={() => accept.mutate(token)}><CheckCircle2 className="size-4" />Chấp nhận lời mời</Button> : <Button className="mt-6 w-full" onClick={() => navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`)}>Đăng nhập để tiếp tục</Button>}</Card></main>
}
