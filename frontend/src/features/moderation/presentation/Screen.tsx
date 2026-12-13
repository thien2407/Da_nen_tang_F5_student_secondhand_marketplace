function Submit({
  api,
  go,
  id,
  upload,
}: Props & { id: string; upload: Upload }) {
  const [reason, choose] = useState<Reason>(),
    [description, describe] = useState("");
  const count = Array.from(description).length;
  const listing = useQuery({
    queryKey: ["moderation", "subject", id],
    queryFn: () => api.subject(id),
    gcTime: 0,
  });

  const { run, busy, notice } = useChange();
  const [photo, setPhoto] = useState<{ uri: string; id?: string }>();
  const pick = (camera: boolean) =>
    run(async () => {
      const uri = await preparePhoto(camera);
      if (uri) setPhoto({ uri });
    }, "");
}
