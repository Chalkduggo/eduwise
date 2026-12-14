STEPS = []


def step(order):
    """Decorator: register a row step to run at position `order`."""
    def register(fn):
        STEPS.append((order, fn))
        return fn
    return register


def ordered_steps():
    return [fn for _, fn in sorted(STEPS, key=lambda pair: pair[0])]
