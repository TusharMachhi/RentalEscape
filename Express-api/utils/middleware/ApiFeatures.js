export const buildMongoFilter = (queryStr) => {
  const queryObj = { ...queryStr };

  const excludedFields = ["page", "fields", "limit", "sort", "populate"];

  excludedFields.forEach((field) => delete queryObj[field]);

  let queryString = JSON.stringify(queryObj);

  queryString = queryString.replace(
    /\b(gt|gte|ne|neq|lt|lte|regex|eq)\b/g,
    (match) => `$${match}`,
  );

  return JSON.parse(queryString);
};

export class ApiFeatures {
  constructor(query, queryStr, total) {
    this.query = query;
    this.total = total;
    this.queryStr = queryStr;
    this.pagination = {};
  }

  filter() {
    this.query = this.query.find(buildMongoFilter(this.queryStr));
    return this;
  }

  sort() {
    if (this.queryStr.sort) {
      const sortBy = this.queryStr.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }

    return this;
  }

  fields() {
    if (this.queryStr.fields) {
      const fields = this.queryStr.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    }

    return this;
  }

  populate(allowedPopulate = {}) {
    const populateQuery = this.queryStr.populate;

    if (!populateQuery) {
      return this;
    }

    populateQuery.split(";").forEach((item) => {
      const [path, requestedSelect] = item.split(":");
      const config = allowedPopulate[path];

      if (!config) {
        return;
      }

      if (!requestedSelect) {
        this.query = this.query.populate(path);
        return;
      }

      const selectedFields = requestedSelect
        .split(",")
        .filter((field) => config.fields?.includes(field));

      if (selectedFields.length === 0) {
        return;
      }

      this.query = this.query.populate({
        path,
        select: selectedFields.join(" "),
      });
    });

    return this;
  }

  paginate() {
    const page = parseInt(this.queryStr.page, 10) || 1;
    const limit = parseInt(this.queryStr.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    if (startIndex > 0) {
      this.pagination.prev = { page: page - 1, limit };
    }

    if (endIndex < this.total) {
      this.pagination.next = { page: page + 1, limit };
    }

    this.pagination.hasNextPage = endIndex < this.total;
    this.pagination.hasPrevPage = startIndex > 0;

    this.query = this.query.skip(startIndex).limit(limit);

    return this;
  }
}
