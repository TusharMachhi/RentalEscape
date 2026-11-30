export const baseRepo = (Model) => ({
  create: (data) => new Model(data).save(),

  updateById: (id, data) =>
    Model.findByIdAndUpdate(
      id,
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ),

  deleteById: (id) => Model.findByIdAndDelete(id),

  findById: (id, select = "") => Model.findById(id, select),

  findOne: (filter = {}) => Model.findOne(filter),

  find: (filter = {}) => Model.find(filter),

  totalDocuments: (filter = {}) => Model.countDocuments(filter),
});
