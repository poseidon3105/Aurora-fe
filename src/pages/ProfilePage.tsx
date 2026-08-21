import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Camera, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Avatar, Button, Card, Field, Input, LoadingBlock } from '@/components/ui'
import { formatDate, getErrorMessage } from '@/lib/utils'

const profileSchema = z.object({ fullName: z.string().min(2, 'Họ tên cần tối thiểu 2 ký tự') })

export function ProfilePage() {
  const client = useQueryClient()
  const { refreshProfile } = useAuth()
  const profile = useQuery({ queryKey: ['profile'], queryFn: api.profile.get })
  const [avatar, setAvatar] = useState<File | null>(null)
  const form = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema), defaultValues: { fullName: '' } })

  useEffect(() => { if (profile.data) form.reset({ fullName: profile.data.fullName }) }, [profile.data, form])

  const update = useMutation({
    mutationFn: async ({ fullName }: { fullName: string }) => {
      const data = new FormData()
      data.append('fullName', fullName)
      if (avatar) data.append('avatar', avatar)
      return api.profile.update(data)
    },
    onSuccess: async () => { await refreshProfile(); client.invalidateQueries({ queryKey: ['profile'] }); toast.success('Đã cập nhật hồ sơ') },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  if (profile.isPending) return <LoadingBlock />
  if (!profile.data) return null

  return <div className="enter mx-auto max-w-3xl space-y-6"><section><p className="text-sm font-bold uppercase tracking-[.14em] text-primary">Tài khoản</p><h1 className="mt-1 text-3xl font-bold">Hồ sơ cá nhân</h1><p className="mt-2 text-sm text-muted-foreground">Cập nhật thông tin hiển thị của bạn.</p></section><Card className="p-5 sm:p-7"><div className="mb-6 flex items-center gap-4"><div className="relative"><Avatar name={profile.data.fullName} src={avatar ? URL.createObjectURL(avatar) : profile.data.avatarUrl} className="size-16 text-lg" /><label className="absolute -bottom-1 -right-1 grid size-7 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-sm"><Camera className="size-3.5" /><input className="sr-only" type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={(event) => setAvatar(event.target.files?.[0] ?? null)} /></label></div><div><h2 className="text-lg font-bold">{profile.data.fullName}</h2><p className="text-sm text-muted-foreground">{profile.data.email}</p></div></div><form className="grid gap-5" onSubmit={form.handleSubmit((data) => update.mutate(data))}><Field label="Họ và tên" error={form.formState.errors.fullName?.message}><Input {...form.register('fullName')} /></Field><Field label="Email"><Input value={profile.data.email} disabled /></Field><Button className="justify-self-start" type="submit" loading={update.isPending}><UserRound className="size-4" />Lưu thay đổi</Button></form></Card><p className="text-xs text-muted-foreground">Tham gia Aurora từ {formatDate(profile.data.createdAt)}. Các thao tác mật khẩu và xóa tài khoản nằm trong Cài đặt tài khoản.</p></div>
}
