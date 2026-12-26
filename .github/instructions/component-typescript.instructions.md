---
applyTo: 'apps/ui/src/app/**/*.component.ts'
---

# Component TypeScript

## Signals

Declare every signal as `readonly`.

```ts
protected readonly books = signal<Book[]>([]);
private readonly imageBlob = signal<Blob | undefined>(undefined);
```

## Computed signals

Create computed signals using a private or protected factory function. Assign the
computed signal by calling the factory, and return `Signal<T>` explicitly from
the factory.

```ts
protected readonly books = this.computeBooks();

private computeBooks(): Signal<Book[]> {
    return computed(() => {
        // ...
    });
}
```

## Component members

Members accessed from the component template or HTML must be `protected`, not
`private`.

## Change detection

Use Angular's default `ChangeDetectionStrategy.OnPush` change detection. Do not
set `changeDetection: ChangeDetectionStrategy.Eager`. If a component explicitly
uses eager change detection, change it to `ChangeDetectionStrategy.OnPush`, or
remove the explicit setting.
