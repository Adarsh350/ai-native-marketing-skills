export const A = () => (
  <div>
    <Star className="a" />
    <Star className="b" />
    <Star className="c" />
  </div>
);
export const B = () => <div>{[1, 2, 3, 4, 5].map((i) => <Star key={i} />)}</div>;
