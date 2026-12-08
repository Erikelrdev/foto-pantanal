<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the existing storefront markup and asset pointers; live products replace only the card data source to preserve the original design.
- Use authenticated server functions plus database RLS for administration and a service-only transactional order RPC for public orders.
- Never grant administrators on signup: owner access requires a confirmed account identified explicitly through the workspace owner verification process.
- Keep the single auth event subscriber in StoreProvider, including recovery state, to avoid losing password recovery when the auth client consumes the URL fragment.
- Classify authentication failures through the shared auth-feedback helper; never render raw provider messages or distinguish existing emails from generic signup failures.
- Keep exact price-input conversion and cart-addition validation in shared store rules, used by forms and cart state, to prevent silent rounding and invalid additions.
- Public customer registration uses browser-held random capabilities hashed on the server and service-only transactional writes; never identify or disclose a customer by email alone.
- Hydrate shopping storage only after mount, resolve cart IDs against the live catalogue, and persist request fingerprints for idempotent checkout retries across reloads.
