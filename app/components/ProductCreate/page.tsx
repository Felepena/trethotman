"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"

const pollCreateSchema = z.object({
    name: z.string().min(1, "Name is required").max(100, "Max 100 characters"),
    description: z.string().min(1, "Description is required").max(500, "Max 500 characters"),
})

type PollCreateForm = z.infer<typeof pollCreateSchema>

interface CreatePollResponse {
    success: boolean;
    data: {
        id: string;
        name: string;
        description: string;
        createdAt: string;
        participants?: number;
        winner?: string | null;
    };
}

export default function ProductCreate() {
    const queryClient = useQueryClient()

    const { register, handleSubmit, reset, formState: { errors } } = useForm<PollCreateForm>({
        resolver: zodResolver(pollCreateSchema),
        defaultValues: { name: "", description: "" },
    })

    const mutation = useMutation<CreatePollResponse, Error, PollCreateForm>({
        mutationFn: async (pollData: PollCreateForm) => {
            const response = await fetch("https://v0-game-poll-api.vercel.app/api/polls", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(pollData),
            })
            if (!response.ok) {
                let details = ''
                try { details = await response.text() } catch {}
                throw new Error(`Failed to create poll: ${response.status} ${response.statusText}${details ? ` - ${details}` : ''}`)
            }
            return response.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["polls"] })
            reset()
        },
    })

    const onSubmit = (data: PollCreateForm) => mutation.mutate(data)

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
            <div>
                <label htmlFor="name" className="block mb-1 font-medium">Name</label>
                <input id="name" type="text" {...register("name")} className="w-full rounded border p-2" />
                {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>

            <div>
                <label htmlFor="description" className="block mb-1 font-medium">Description</label>
                <textarea id="description" rows={3} {...register("description")} className="w-full rounded border p-2" />
                {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
            </div>

            <button type="submit" disabled={mutation.isPending} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
                {mutation.isPending ? "Creating…" : "Create Poll"}
            </button>
            {mutation.isError && (
                <p className="text-sm text-red-600">{(mutation.error as Error).message}</p>
            )}
        </form>
    )
}
